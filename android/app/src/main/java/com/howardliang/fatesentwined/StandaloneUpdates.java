package com.howardliang.fatesentwined;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.DownloadManager;
import android.content.Intent;
import android.net.Uri;
import android.content.SharedPreferences;
import android.database.Cursor;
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
                SharedPreferences prefs=activity.getSharedPreferences("apk-update",0);
                if(prefs.getInt("version",Integer.MAX_VALUE)<=installed){
                    long id=prefs.getLong("id",-1);
                    if(id>=0) activity.getSystemService(DownloadManager.class).remove(id);
                    prefs.edit().clear().apply();
                }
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
                final int existing=status(activity.getSystemService(DownloadManager.class),prefs.getLong("id",-1));
                final boolean ready=prefs.getInt("version",0)==code && existing==DownloadManager.STATUS_SUCCESSFUL;
                final long mb = (size+999999)/1000000;
                activity.runOnUiThread(() -> {
                    if (activity.isFinishing() || activity.isDestroyed() || !activity.hasWindowFocus()) return;
                    new AlertDialog.Builder(activity).setTitle("Fates Entwined update")
                        .setMessage(ready?"The update is ready. Confirm it in Android to replace the installed version.":"Android build "+code+" is available ("+mb+" MB). Download over Wi-Fi if possible. Android will ask you to confirm installation.")
                        .setNegativeButton("Later",null)
                        .setPositiveButton(ready?"Install":"Download",(dialog,which)->download(activity,code)).show();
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

    private static int status(DownloadManager manager,long id){
        if(id<0)return -1;
        try(Cursor c=manager.query(new DownloadManager.Query().setFilterById(id))){
            return c!=null && c.moveToFirst()?c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS)):-1;
        }
    }

    private static void download(Activity activity,int code){
        try{
            DownloadManager manager=activity.getSystemService(DownloadManager.class);
            SharedPreferences prefs=activity.getSharedPreferences("apk-update",0);
            long id=prefs.getLong("id",-1);
            int state=status(manager,id);
            if(prefs.getInt("version",0)!=code || state<0 || state==DownloadManager.STATUS_FAILED){
                if(id>=0)manager.remove(id);
                String name=PREFIX+code+".apk";
                Uri url=Uri.parse("https://github.com/"+REPO+"/releases/download/android-standalone/"+name);
                id=manager.enqueue(new DownloadManager.Request(url).setTitle(name)
                    .setMimeType("application/vnd.android.package-archive")
                    .setDestinationInExternalFilesDir(activity,Environment.DIRECTORY_DOWNLOADS,name)
                    .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED));
                prefs.edit().putLong("id",id).putInt("version",code).apply();
            }
            awaitInstaller(activity,manager,id);
        }catch(RuntimeException e){Toast.makeText(activity,"Could not download the update",Toast.LENGTH_LONG).show();}
    }

    private static void awaitInstaller(Activity activity,DownloadManager manager,long id){
        if(activity.isFinishing() || activity.isDestroyed())return;
        try{
            int state=status(manager,id);
            if(state<0 || state==DownloadManager.STATUS_FAILED){
                Toast.makeText(activity,"Update failed. Restart the game to retry.",Toast.LENGTH_LONG).show();
                return;
            }
            if(state!=DownloadManager.STATUS_SUCCESSFUL || !activity.hasWindowFocus()){
                activity.getWindow().getDecorView().postDelayed(()->awaitInstaller(activity,manager,id),2000);
                return;
            }
            Uri apk=manager.getUriForDownloadedFile(id);
            if(apk==null)throw new IllegalStateException();
            activity.startActivity(new Intent(Intent.ACTION_VIEW)
                .setDataAndType(apk,"application/vnd.android.package-archive")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
        }catch(RuntimeException e){Toast.makeText(activity,"Could not open installer. Restart the game to retry.",Toast.LENGTH_LONG).show();}
    }
}
