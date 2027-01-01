package com.mosabaqat.app;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.List;

@CapacitorPlugin(name = "LocalServer")
public class LocalServerPlugin extends Plugin {
    private static LocalHttpServer serverInstance;

    @PluginMethod
    public void start(PluginCall call) {
        int port = call.getInt("port", 8080);
        try {
            if (serverInstance == null || !serverInstance.isRunning()) {
                serverInstance = new LocalHttpServer(getContext(), port);
                serverInstance.start();
            }
            JSObject ret = new JSObject();
            ret.put("ok", true);
            ret.put("port", port);
            List<String> urls = serverInstance.getLocalUrls();
            ret.put("urls", new JSArray(urls));
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Failed to start local server: " + e.getMessage());
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        if (serverInstance != null) {
            serverInstance.stop();
            serverInstance = null;
        }
        JSObject ret = new JSObject();
        ret.put("ok", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void status(PluginCall call) {
        boolean running = serverInstance != null && serverInstance.isRunning();
        JSObject ret = new JSObject();
        ret.put("running", running);
        if (running) {
            ret.put("urls", new JSArray(serverInstance.getLocalUrls()));
        }
        call.resolve(ret);
    }
}
