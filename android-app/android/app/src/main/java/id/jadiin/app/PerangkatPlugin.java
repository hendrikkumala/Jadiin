package id.jadiin.app;

import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.WindowManager;
import androidx.browser.customtabs.CustomTabsIntent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/** Yang tidak bisa dilakukan halaman web di dalam aplikasi: login lewat browser HP, simpan ke galeri, bagikan, salin. */
@CapacitorPlugin(name = "Perangkat")
public class PerangkatPlugin extends Plugin {

    private static class Berkas {

        final Uri uri;
        final OutputStream isi;

        Berkas(Uri uri, OutputStream isi) {
            this.uri = uri;
            this.isi = isi;
        }
    }

    private final Map<String, Berkas> ditulis = new ConcurrentHashMap<>();
    private final Set<String> milikKita = ConcurrentHashMap.newKeySet();

    // ---------- Login: situs provider dibuka di browser HP, lalu kembali lewat jadiin://login ----------
    @Override
    public void load() {
        terimaTautan(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        terimaTautan(intent);
    }

    private void terimaTautan(Intent intent) {
        Uri u = intent == null ? null : intent.getData();
        if (u == null || !"jadiin".equals(u.getScheme()) || !"login".equals(u.getHost())) return;
        // Dibuka lagi dari daftar aplikasi terakhir: kodenya sudah pernah dipakai.
        if ((intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        intent.setData(null);
        JSObject data = new JSObject();
        data.put("url", u.toString());
        notifyListeners("login", data, true); // ditahan sampai halamannya siap mendengarkan
    }

    @PluginMethod
    public void buka(PluginCall call) {
        Uri u = Uri.parse(call.getString("url", ""));
        if (!"https".equals(u.getScheme())) {
            call.reject("Alamatnya tidak bisa dibuka.");
            return;
        }
        getActivity().runOnUiThread(() -> {
            try {
                new CustomTabsIntent.Builder().setShowTitle(true).build().launchUrl(getActivity(), u);
                call.resolve();
            } catch (ActivityNotFoundException e) {
                call.reject("Tidak ada browser di HP ini.");
            }
        });
    }

    // ---------- Berkas: ditulis sepotong-sepotong supaya video besar tidak menghabiskan memori ----------
    @PluginMethod
    public void mulai(PluginCall call) {
        String nama = call.getString("nama", "jadiin"), mime = call.getString("mime", "application/octet-stream");
        String folder;
        Uri tempat;
        if (mime.startsWith("video/")) {
            folder = Environment.DIRECTORY_MOVIES;
            tempat = MediaStore.Video.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY);
        } else if (mime.startsWith("image/")) {
            folder = Environment.DIRECTORY_PICTURES;
            tempat = MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY);
        } else {
            folder = Environment.DIRECTORY_DOWNLOADS;
            tempat = MediaStore.Downloads.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY);
        }
        ContentValues v = new ContentValues();
        v.put(MediaStore.MediaColumns.DISPLAY_NAME, nama.replaceAll("[\\\\/:*?\"<>|]", "-"));
        v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
        v.put(MediaStore.MediaColumns.RELATIVE_PATH, folder + "/Jadiin");
        v.put(MediaStore.MediaColumns.IS_PENDING, 1); // belum terlihat di galeri sampai selesai
        ContentResolver r = getContext().getContentResolver();
        Uri uri = null;
        try {
            uri = r.insert(tempat, v);
            OutputStream isi = uri == null ? null : r.openOutputStream(uri);
            if (isi == null) throw new IOException("kosong");
            String id = UUID.randomUUID().toString();
            ditulis.put(id, new Berkas(uri, isi));
            JSObject h = new JSObject();
            h.put("id", id);
            call.resolve(h);
        } catch (Exception e) {
            if (uri != null) r.delete(uri, null, null);
            call.reject("Berkasnya tidak bisa dibuat.", e);
        }
    }

    @PluginMethod
    public void tulis(PluginCall call) {
        Berkas b = ditulis.get(call.getString("id", ""));
        try {
            if (b == null) throw new IOException("tidak dikenal");
            b.isi.write(Base64.decode(call.getString("data", ""), Base64.DEFAULT));
            call.resolve();
        } catch (Exception e) {
            call.reject("Penyimpanan HP penuh atau tidak bisa ditulis.", e);
        }
    }

    @PluginMethod
    public void selesai(PluginCall call) {
        Berkas b = ditulis.remove(call.getString("id", ""));
        try {
            if (b == null) throw new IOException("tidak dikenal");
            b.isi.close();
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.IS_PENDING, 0);
            getContext().getContentResolver().update(b.uri, v, null, null);
            milikKita.add(b.uri.toString());
            JSObject h = new JSObject();
            h.put("uri", b.uri.toString());
            call.resolve(h);
        } catch (Exception e) {
            if (b != null) getContext().getContentResolver().delete(b.uri, null, null);
            call.reject("Berkasnya gagal disimpan.", e);
        }
    }

    @PluginMethod
    public void batal(PluginCall call) {
        Berkas b = ditulis.remove(call.getString("id", ""));
        if (b != null) {
            try {
                b.isi.close();
            } catch (IOException ignored) {}
            getContext().getContentResolver().delete(b.uri, null, null);
        }
        call.resolve();
    }

    // Hanya berkas yang baru dibuat aplikasi ini.
    @PluginMethod
    public void bagikan(PluginCall call) {
        String alamat = call.getString("uri", ""), teks = call.getString("teks", "");
        if (!milikKita.contains(alamat)) {
            call.reject("Berkasnya tidak ditemukan.");
            return;
        }
        Uri uri = Uri.parse(alamat);
        Intent i = new Intent(Intent.ACTION_SEND);
        i.setType(call.getString("mime", "*/*"));
        i.putExtra(Intent.EXTRA_STREAM, uri);
        if (!teks.isEmpty()) i.putExtra(Intent.EXTRA_TEXT, teks);
        i.setClipData(ClipData.newRawUri("", uri));
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        getActivity().startActivity(Intent.createChooser(i, null));
        call.resolve();
    }

    @PluginMethod
    public void salin(PluginCall call) {
        ClipboardManager c = (ClipboardManager) getContext().getSystemService(Context.CLIPBOARD_SERVICE);
        c.setPrimaryClip(ClipData.newPlainText("Jadiin", call.getString("teks", "")));
        call.resolve();
    }

    // Layar tidak mati selama video dibuat.
    @PluginMethod
    public void layar(PluginCall call) {
        boolean nyala = Boolean.TRUE.equals(call.getBoolean("nyala", false));
        getActivity().runOnUiThread(() -> {
            if (nyala) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            call.resolve();
        });
    }
}
