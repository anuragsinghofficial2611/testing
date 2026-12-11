import {
  createPost,
  exchangeCode,
  getAuthorizationUrl,
  getXUser,
  refreshAccessToken
} from "../services/x.service.js";
import {
  createCodeChallenge,
  createCodeVerifier,
  createState
} from "../utils/oauth.js";

export function startXAuth(req, res) {
  //development mode content only
  console.log('request recieved on backend to start x oauth')
  const codeVerifier = createCodeVerifier();
  const state = createState();

  req.session.oauth = {
    codeVerifier,
    state,
    createdAt: Date.now()
  };

  const codeChallenge = createCodeChallenge(codeVerifier);
  const url = getAuthorizationUrl({ state, codeChallenge });
  console.log('respones sent with auth url');
  res.json({authUrl: url});
}

export async function handleXCallback(req, res, next) {
  try {
    //for development mode only 
    console.log('request recieved on callback endpoint');

    const { code, state, error } = req.query;
    const pending = req.session.oauth;

    //only for testing in development mode 
    console.log('callback came and being handled');
    console.log("these are the informations :  ",code,state);

    if (error) return res.status(400).send(`X authorization failed: ${error}`);
    if (!code || !state || !pending || state !== pending.state) {
      return res.status(400).send("Invalid or expired OAuth state. Please connect again.");
    }
    if (Date.now() - pending.createdAt > 10 * 60 * 1000) {
      delete req.session.oauth;
      return res.status(400).send("OAuth request expired. Please connect again.");
    }

    delete req.session.oauth;
    const tokens = await exchangeCode({
      code: String(code),
      codeVerifier: pending.codeVerifier
    });

    const profile = await getXUser(tokens.access_token);
    req.session.xTokens = {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token || null,
      expiresAt: Date.now() + (tokens.expires_in || 7200) * 1000,
      user: profile.data
    };
    //for development mode only 
    console.log(profile.data);
    res.redirect(
      process.env.NODE_ENV === "production"
        ? "/?connected=1"
        : "http://localhost:3000/?connected=1"
    );
  } catch (error) {
    next(error);
  }
}

export function getConnectionStatus(req, res) {
  const connection = req.session.xTokens;
  res.json({
    connected: Boolean(connection?.accessToken),
    user: connection?.user || null,
    expiresAt: connection?.expiresAt || null
  });
}

export async function publishPost(req, res, next) {
  try {
    const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
    if (!text) return res.status(400).json({ error: "Post text is required." });
    if (text.length > 280) return res.status(400).json({ error: "Post exceeds 280 characters." });

    const tokens = req.session.xTokens;
    if (!tokens?.accessToken) {
      return res.status(401).json({ error: "Connect your X account first." });
    }

    if (tokens.expiresAt && Date.now() >= tokens.expiresAt) {
      if (!tokens.refreshToken) {
        return res.status(401).json({ error: "Access token expired. Reconnect your X account." });
      }
      const refreshed = await refreshAccessToken(tokens.refreshToken);
      tokens.accessToken = refreshed.access_token;
      tokens.refreshToken = refreshed.refresh_token || tokens.refreshToken;
      tokens.expiresAt = Date.now() + (refreshed.expires_in || 7200) * 1000;
    }

    const result = await createPost(tokens.accessToken, text);
    res.status(201).json({ success: true, post: result.data });
  } catch (error) {
    next(error);
  }
}

export function disconnectX(req, res) {
  delete req.session.xTokens;
  res.json({ success: true });
}
