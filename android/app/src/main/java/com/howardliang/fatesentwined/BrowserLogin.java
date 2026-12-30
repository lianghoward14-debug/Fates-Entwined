package com.howardliang.fatesentwined;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.function.Consumer;
import org.json.JSONObject;

// One browser session, bound only to this phone. Never put credentials in a URL.
final class BrowserLogin implements Closeable {
    private final String nonce=UUID.randomUUID().toString();
    private volatile ServerSocket listener;
    private volatile boolean closed;

    public void close(){
        closed=true;
        try { if(listener!=null)listener.close(); } catch(IOException ignored){}
    }

    void start(Activity activity,Consumer<String> done){
        new Thread(()->{
            String result="";
            try(ServerSocket server=new ServerSocket(0,4,InetAddress.getByName("127.0.0.1"))){
                listener=server;
                if(closed)return;
                String host="localhost:"+server.getLocalPort();
                String origin="http://"+host;
                ByteArrayOutputStream html=new ByteArrayOutputStream();
                try(InputStream in=activity.getAssets().open("src/scripts/android-login.html")){
                    byte[] buf=new byte[4096];
                    for(int n;(n=in.read(buf))!=-1;)html.write(buf,0,n);
                }
                activity.runOnUiThread(()->{
                    if(closed||activity.isDestroyed())return;
                    try { activity.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(origin+"/#"+nonce)).addCategory(Intent.CATEGORY_BROWSABLE)); }
                    catch(RuntimeException e){ close();done.accept(""); }
                });
                long end=android.os.SystemClock.elapsedRealtime()+180000;
                while(!closed){
                    long left=end-android.os.SystemClock.elapsedRealtime();
                    if(left<=0)break;
                    server.setSoTimeout((int)left);
                    try(Socket socket=server.accept()){
                        socket.setSoTimeout(3000);
                        InputStream in=new BufferedInputStream(socket.getInputStream());
                        StringBuilder header=new StringBuilder();
                        while(header.length()<8192){
                            int ch=in.read();
                            if(ch<0)break;
                            header.append((char)ch);
                            if(ch==10&&header.toString().endsWith("\r\n\r\n"))break;
                        }
                        String[] lines=header.toString().split("\r\n");
                        java.util.Map<String,String> headers=new java.util.HashMap<>();
                        for(String line:lines){
                            int sep=line.indexOf(':');
                            if(sep>0)headers.put(line.substring(0,sep).toLowerCase(java.util.Locale.ROOT),line.substring(sep+1).trim());
                        }
                        if(!host.equals(headers.get("host")))continue;
                        if(lines[0].equals("GET / HTTP/1.1"))reply(socket,html.toByteArray());
                        else if(lines[0].equals("POST /complete HTTP/1.1")&&origin.equals(headers.get("origin"))&&nonce.equals(headers.get("x-fate-session"))){
                            int n=Integer.parseInt(headers.get("content-length"));
                            if(n<=0||n>16384)continue;
                            byte[] body=new byte[n];
                            new DataInputStream(in).readFully(body);
                            JSONObject tokens=new JSONObject(new String(body,StandardCharsets.UTF_8));
                            if(tokens.optString("idToken").isEmpty()&&tokens.optString("accessToken").isEmpty())continue;
                            result=tokens.toString();
                            reply(socket,new byte[0]);
                            break;
                        }
                    }catch(SocketTimeoutException e){if(android.os.SystemClock.elapsedRealtime()>=end)break;}
                    catch(Exception ignored){if(server.isClosed()||!result.isEmpty())break;}
                }
            }catch(IOException ignored){}
            String payload=result;
            activity.runOnUiThread(()->{if(!closed)done.accept(payload);});
        },"Google browser login").start();
    }

    private static void reply(Socket s,byte[] body)throws IOException{
        OutputStream out=s.getOutputStream();
        out.write(("HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer\r\nX-Frame-Options: DENY\r\nConnection: close\r\nContent-Length: "+body.length+"\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
        out.write(body);out.flush();
    }
}
