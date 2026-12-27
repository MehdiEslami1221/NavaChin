package ir.mehdieslami.navachin;

import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;

/** Detached ES256 wire verifier. Android API 29+. Parse JSON only after verification. */
public final class VerifyPack {
    private static final String KID = "3cb23665658313cb";
    private static final String SPKI = "MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEeiqgCyDzBbhXes6qcX5RpKkQzPkH1L08ED0RuiEdKWb/I1YQ7Ng0iD/NfaEE3P7zYLDbBOllUhNcXn6tFVlG5g==";
    private static byte[] integer(byte[] raw, int offset) {
        int start = offset, end = offset + 32;
        while (start < end - 1 && raw[start] == 0) ++start;
        int pad = (raw[start] & 128) == 0 ? 0 : 1;
        byte[] out = new byte[2 + pad + end - start];
        out[0] = 2;
        out[1] = (byte)(out.length - 2);
        System.arraycopy(raw, start, out, 2 + pad, end - start);
        return out;
    }
    private static byte[] der(byte[] raw) {
        if (raw.length != 64) throw new IllegalArgumentException("Expected 64 bytes");
        byte[] r = integer(raw, 0), s = integer(raw, 32);
        byte[] out = new byte[2 + r.length + s.length];
        out[0] = 48;
        out[1] = (byte)(out.length - 2);
        System.arraycopy(r, 0, out, 2, r.length);
        System.arraycopy(s, 0, out, 2 + r.length, s.length);
        return out;
    }
    public static byte[] verify(String kid, String algorithm, String payload, String signature)
            throws java.security.GeneralSecurityException {
        if (!KID.equals(kid) || !"ES256".equals(algorithm) || payload.length() > 262144
                || signature.length() != 88) throw new SecurityException("Invalid envelope");
        Base64.Decoder b64 = Base64.getDecoder();
        byte[] message = b64.decode(payload);
        PublicKey pk = KeyFactory.getInstance("EC").generatePublic(new X509EncodedKeySpec(b64.decode(SPKI)));
        Signature verifier = Signature.getInstance("SHA256withECDSA");
        verifier.initVerify(pk);
        verifier.update(message);
        if (!verifier.verify(der(b64.decode(signature)))) throw new SecurityException("Signature rejected");
        return message;
    }
}
