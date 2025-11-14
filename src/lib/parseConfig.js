import Parse from 'parse'; // ✅ Use standard Parse JS SDK (not 'parse/react-native')

const PARSE_APP_ID = process.env.NEXT_PUBLIC_PARSE_APP_ID;
const PARSE_JS_KEY = process.env.NEXT_PUBLIC_PARSE_JS_KEY;
const PARSE_SERVER_URL = "https://parseapi.back4app.com/";

// Initialize Parse (no AsyncStorage needed in Next.js)
Parse.initialize(PARSE_APP_ID, PARSE_JS_KEY);
Parse.serverURL = PARSE_SERVER_URL;

export default Parse;