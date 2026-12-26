package com.howardliang.fatesentwined;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.DownloadManager;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.util.Log;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.URL;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONArray;
import org.json.JSONObject;

final class StandaloneUpdates {
    private static final String REPO = "lianghoward14-debug/Fates-Entwined";
    private static final String FEED = "https://api.github.com/repos/"+REPO+"/releases/tags/android-standalone";
    private static final String PREFIX = "Fates-Entwined-Android-";

    static void check(Activity activity) {
        // Play builds never check the standalone channel.
        if (!activity.getPackageName().equals("com.howardliang.fatesentwined.standalone")) return;
        new Thread(() -> {
            try {
                int installed = activity.getPackageManager().getPackageInfo(activity.getPackageName(),0).versionCode;
                JSONArray files = release().getJSONArray("assets");
                int newest = installed;
                long size = 0;
                for (int i=0;i<files.length();i++) {
                    JSONObject asset = files.getJSONObject(i);
                    String name = asset.getString("name");
                    if (!name.matches(PREFIX+"[1-9][0-9]{0,8}\\.apk") || !"uploaded".equals(asset.optString("state"))) continue;
                    int version = Integer.parseInt(name.substring(PREFIX.length(),name.length()-4));
                    if (version>newest && asset.optLong("size")>0) {
                        newest = version;
                        size = asset.getLong("size");
                    }
                }
                if (newest<=installed) return;
                final int code = newest;
                final long mb = (size+999999)/1000000;
                activity.runOnUiThread(() -> {
                    if (activity.isFinishing() || activity.isDestroyed() || !activity.hasWindowFocus()) return;
                    new AlertDialog.Builder(activity).setTitle("Fates Entwined update")
                        .setMessage("Android build "+code+" is available ("+mb+" MB). Download over Wi-Fi if possible. Open the completed download to approve installation.")
                        .setNegativeButton("Later",null)
                        .setPositiveButton("Download",(dialog,which)->download(activity,code)).show();
                });
            } catch (Exception e) { Log.i("Fates","No Android release available",e); }
        },"Check Android release").start();
    }

    private static JSONObject release() throws Exception {
        HttpsURLConnection c=(HttpsURLConnection)new URL(FEED).openConnection();
        c.setConnectTimeout(6000);
        c.setReadTimeout(6000);
        c.setRequestProperty("User-Agent","Fates-Entwined-Android");
        c.setInstanceFollowRedirects(false);
        try(InputStream in=c.getInputStream();ByteArrayOutputStream data=new ByteArrayOutputStream()){
            byte[] buffer=new byte[8192];
            for(int n;(n=in.read(buffer))!=-1;){
                if(data.size()+n>1048576)throw new java.io.IOException("Release too large");
                data.write(buffer,0,n);
            }
            return new JSONObject(data.toString("UTF-8"));
        } finally { c.disconnect(); }
    }

    private static void download(Activity activity,int code){
        String name=PREFIX+code+".apk";
        Uri url=Uri.parse("https://github.com/"+REPO+"/releases/download/android-standalone/"+name);
        if(Build.VERSION.SDK_INT>=29){
            try{
                DownloadManager manager=activity.getSystemService(DownloadManager.class);
                manager.enqueue(new DownloadManager.Request(url).setTitle(name)
                    .setMimeType("application/vnd.android.package-archive")
                    .setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS,name)
                    .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED));
                Toast.makeText(activity,"Downloading to Downloads",Toast.LENGTH_SHORT).show();
                return;
            }catch(RuntimeException ignored){}
        }
        try{activity.startActivity(new Intent(Intent.ACTION_VIEW,url));}
        catch(RuntimeException e){Toast.makeText(activity,"Could not open download",Toast.LENGTH_LONG).show();}
    }
}
