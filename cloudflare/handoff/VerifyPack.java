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
    public static void main(String[] args) throws Exception {
        java.io.BufferedReader in = new java.io.BufferedReader(new java.io.InputStreamReader(System.in, "US-ASCII"));
        String kid=in.readLine(), alg=in.readLine(), body=in.readLine(), sig=in.readLine();
        byte[] bytes=verify(kid,alg,body,sig);
        if (bytes.length==0) throw new AssertionError();
        bytes[0]^=1;
        try {
            verify(kid,alg,Base64.getEncoder().encodeToString(bytes),sig);
            throw new AssertionError("Tampered message accepted");
        } catch(SecurityException expected) {
            System.out.println("Java v4 signature and mutation test passed");
        }
    }
}
