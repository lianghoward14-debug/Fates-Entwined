param([int]$Code=1,[switch]$ReuseStaged,[switch]$UnsignedCI)
$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..')
function Invoke-BuildTool([string]$Exe,[string[]]$Arguments){
    & $Exe @Arguments
    if ($LASTEXITCODE -ne 0) {throw "$Exe failed with $LASTEXITCODE"}
}
if ($Code -lt 1 -or $Code -gt 999999999) {throw 'Invalid build code'}
if (!$ReuseStaged) {Invoke-BuildTool node @('tools/prepare-android.cjs')}
$root=(Get-Location).Path
if ($UnsignedCI) {
    $jdk=$env:JAVA_HOME
    $tools="$env:ANDROID_HOME/build-tools/35.0.0"
    $platform="$env:ANDROID_HOME/platforms/android-36/android.jar"
} else {
    $jdk=(Get-ChildItem android/build/sdk/jdk-17* -Directory |Select-Object -First 1).FullName
    $tools="$root/android/build/sdk/android-15"
    $platform="$root/android/build/sdk/android-36/android.jar"
}
$main="$root/android/app/src/main"
$out="$root/android/build/standalone-$Code"
$keys="$root/android/local-signing"
New-Item -ItemType Directory -Force -Path $out,"$out/classes",$keys |Out-Null
$version=(Get-Content package.json -Raw|ConvertFrom-Json).version
$manifest=(Get-Content "$main/AndroidManifest.xml" -Raw).Replace('<manifest ', '<manifest package="com.howardliang.fatesentwined.standalone" android:versionCode="'+$Code+'" android:versionName="'+$version+'-'+$Code+'" ').Replace('android:name=".GameActivity"','android:name="com.howardliang.fatesentwined.GameActivity"').Replace('<application ','<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES"/><uses-sdk android:minSdkVersion="26" android:targetSdkVersion="36"/><application ')
[IO.File]::WriteAllText("$out/AndroidManifest.xml",$manifest)
Invoke-BuildTool "$tools/aapt2.exe" @('compile','--dir',"$main/res",'-o',"$out/res.zip")
Invoke-BuildTool "$tools/aapt2.exe" @('link','-I',$platform,'--manifest',"$out/AndroidManifest.xml",'-o',"$out/base.apk","$out/res.zip")
$sources=@((Get-ChildItem "$main/java" -Filter *.java -Recurse).FullName)
Invoke-BuildTool "$jdk/bin/javac.exe" (@('-encoding','UTF-8','-source','8','-target','8','-classpath',$platform,'-d',"$out/classes")+$sources)
$classes=@((Get-ChildItem "$out/classes" -Filter *.class -Recurse).FullName)
Invoke-BuildTool "$jdk/bin/java.exe" (@('-cp',"$tools/lib/d8.jar",'com.android.tools.r8.D8','--min-api','26','--lib',$platform,'--output',$out)+$classes)
if (!$UnsignedCI -and !(Test-Path "$keys/standalone.p12")) {
    if(Test-Path "$keys/password.txt"){throw 'Check missing local signing key'}
    $bytes=New-Object byte[] 32
    [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    [IO.File]::WriteAllText("$keys/password.txt",[Convert]::ToBase64String($bytes))
    Invoke-BuildTool "$jdk/bin/keytool.exe" @('-genkeypair','-alias','standalone','-keyalg','RSA','-keysize','3072','-validity','10000','-storetype','PKCS12','-keystore',"$keys/standalone.p12",'-storepass:file',"$keys/password.txt",'-dname','CN=Fates Entwined Local Android')
}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip=[IO.Compression.ZipFile]::Open("$out/base.apk",[IO.Compression.ZipArchiveMode]::Update)
try {
    [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,"$out/classes.dex",'classes.dex')
    $paths=@(Get-Content "$main/assets/game-paths.txt" -Encoding UTF8)+@('game-paths.txt')
    foreach ($path in $paths){
        $file="$main/assets/$path"
        if(![IO.File]::Exists($file)){$file="$root/android/gameassets/src/main/assets/$path"}
        $level=if ($path -match '\.(mp3|png|ogg|jpg|webp|m4a)$'){[IO.Compression.CompressionLevel]::NoCompression}else{[IO.Compression.CompressionLevel]::Fastest}
        [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$file,"assets/$path",$level)
    }
} finally {$zip.Dispose()}
Invoke-BuildTool "$tools/zipalign.exe" @('-f','4',"$out/base.apk","$out/aligned.apk")
if ($UnsignedCI) {return}
$apk="$out/Fates-Entwined-Android-$Code.apk"
Invoke-BuildTool "$jdk/bin/java.exe" @('-jar',"$tools/lib/apksigner.jar",'sign','--ks',"$keys/standalone.p12",'--ks-pass',"file:$keys/password.txt",'--out',$apk,"$out/aligned.apk")
Invoke-BuildTool "$jdk/bin/java.exe" @('-jar',"$tools/lib/apksigner.jar",'verify','--verbose',$apk)
Invoke-BuildTool "$tools/zipalign.exe" @('-c','4',$apk)
Invoke-BuildTool "$tools/aapt.exe" @('dump','badging',$apk)
Get-Item $apk |Select-Object FullName,Length
