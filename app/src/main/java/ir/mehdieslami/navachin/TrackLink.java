package ir.mehdieslami.navachin;

import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.zip.DeflaterOutputStream;
import java.util.zip.Inflater;

/** The fragment stays on the client. This compact format does not authenticate its sender. */
final class TrackLink {
    private static final String PAGE = "https://navachin.mehdieslami.ir/share";
    private static final int LIMIT = 6144;
    private TrackLink() {}

    static String encode(String json) throws Exception {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        if (bytes.length > LIMIT) throw new IllegalArgumentException();
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        try (DeflaterOutputStream out = new DeflaterOutputStream(buffer)) {
            out.write(bytes);
        }
        String payload = Base64.getUrlEncoder().withoutPadding().encodeToString(buffer.toByteArray());
        if (payload.length() > 6000) throw new IllegalArgumentException();
        return PAGE + "#1" + payload;
    }

    static String decode(String link) {
        if (link == null || link.length() > 6100) return "";
        // Chrome's explicit intent button uses a query, since #Intent reserves the fragment.
        String prefix = link.startsWith(PAGE + "#1") ? PAGE + "#1" : PAGE + "?d=1";
        if (!link.startsWith(prefix)) return "";
        String token = link.substring(prefix.length());
        if (!token.matches("[A-Za-z0-9_-]{8,6000}")) return "";
        Inflater inflater = new Inflater();
        try {
            inflater.setInput(Base64.getUrlDecoder().decode(token));
            byte[] output = new byte[LIMIT + 1];
            int length = 0;
            while (!inflater.finished()) {
                int n = inflater.inflate(output, length, output.length - length);
                if (n == 0 || (length += n) > LIMIT) return "";
            }
            if (inflater.getRemaining() != 0) return "";
            return StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(output, 0, length)).toString();
        } catch (Exception invalid) {
            return "";
        } finally {
            inflater.end();
        }
    }
}
