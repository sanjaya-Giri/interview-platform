import { initializeApp, cert, getApps } from "firebase-admin/app";

const projectId = (process.env.FIREBASE_PROJECT_ID || "demoninterview").trim();
const clientEmail = (process.env.FIREBASE_CLIENT_EMAIL || "firebase-adminsdk-fbsvc@demoninterview.iam.gserviceaccount.com").trim();

let privateKey = process.env.FIREBASE_PRIVATE_KEY;
if (privateKey) {
  privateKey = privateKey.trim();
  if (
    (privateKey.startsWith('"') && privateKey.endsWith('"')) ||
    (privateKey.startsWith("'") && privateKey.endsWith("'"))
  ) {
    privateKey = privateKey.slice(1, -1);
  }
  privateKey = privateKey.replace(/\\n/g, "\n");
} else {
  privateKey = `-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDCfmLMrRzjL670\n5RMSfpyi/i+7ePSX1CDS+IDtlFM7jutRjnmfpilwsVxTc+9XrQVagRH7p7WLklzb\nw3VPQ2kFHdnJQnXza2pjhfdjQqK3m19dM6xB0EhewVC/r10SkKuuyhmtVqZbr1Ws\nBnxsGr69RYYpTUsaebapiiBFQRuTVALK9r0D6bUrsv56oi9XEbP432KoyUVLHoql\nLHNjbh+imZ3W5hUicV59VgtztYGu2pr+nWRfqdemDD5yMoaexfWySOBtzNqzLimF\n1xmU6WMcUu3ygFkWG38vAuWuhWeIj/PkePHe3CMuczCjxtsEkx4c2bm5ibARZ95G\netLZSL+5AgMBAAECggEAUne9k9TJXWlwEWX6Xsqxxwjpm1/PsnsfSeVV4acVXbkd\nfXDgkDmn86E4qSgM8cuq6/OzeNXlTB+M4SAxIyFNq/46xLQ6CDNhIn8A5SUxkpG+\nb2oEHcnfjdIBV63XVJJkQZJvLckCc/jV5kG/yyTSALY0i1m7QSgftCadxU+0jhSB\nSQ4MzboJulhlt06wowXYc0iUQmsOPmd1XCE+ESihLj5v/P8p0AWh3+m7GvzSg2ih\ncnKiHApr+RdZRlPJZOoeSM/chvd7POgu/oMePVEDgB/2widmDYdHIyhS2tXkOOmS\nOGCjIK+//J1Nt5eyygEDLpj2IPp8tNvxadlsMuyfQwKBgQDpZY1a+ZIW7IRvuVGh\nh7b18pDMxIKHC3lBASgm5o+XzeObthftW0v90W88GnhnymGB/jLh2KcoXWj708SC\n09TZU1o2bw/3iA++Pj6sHifAuGPNNvoIh/TBaGg9VhHYBDR3+gbXhUdVvHlhx6dd\njiH+ueKM3Zo8LFB0Py59lmWycwKBgQDVVFaA3NkapL0bF0zEpSSpL1WWKdrjEQdh\nG8vJr5BDXXyuhpxRXHY47bgMI7XfJa6XTuCw8VOPhOSzukYXNMPbguHrjDx93WTn\nhYCDriheXBvDYud0ELiKYCTIxZf0LuZoDxEFq2vPZkX5Nd3nNw2J+mhWvB5+jhsv\nJPyeCVC+IwKBgQDm4s8zcDBU/SUGYQ2f/eHA7HTSHJQDhBYveDWARhVG1yaSo1CI\nPgiuzsB7dLQn+Mz9C7rKMMkr5Tw14whDY8rsMsjLkJL7DF6GlIzrN+mbfM099WTj\ni5tUuTRleP+t8nr1NSIPkok/B3QMhrXKlxCKLNkxAQfS/wOX++jB1EZGgQKBgEQP\nlU2lqEp81qyHAYIXohusM2UmU2RwcWdFA/6D2cX0VKwl3EeE9V7yUO7mkcbw8cPq\ncXticyNt5b2Fp4kN15L4LfYFluMdOG05Rag9bzmzr1PmASwhjY7wX6wChplsQSxf\n6jFh4JKZ8acxzWtQQCyOTK2ndR8xXXDsHwCYvj77AoGBANB0MWATUlq7416GfxqB\n4hkzY84VmGs+JWD+sgB+cUmEVwY2+7+36uBCGeO+DYPEv74kmMiBAsz8n66Ir3pm\n4EuCU1mOnYy1NvkFVLVGYB39CfBbxkk0plxvRboyp2LgqOg4+Pa0xLcg2JnWnkSD\n1wGhNyAEmEFnkc0SoYY9uRcZ\n-----END PRIVATE KEY-----\n`;
}

export const app = getApps().length > 0
  ? getApps()[0]
  : initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });