// =============================================
// config/passport.js
// =============================================
// Configure Passport.js for Google OAuth 2.0
// This handles the authentication flow with Google
// =============================================

const passport = require('passport');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const User = require('../Models/User');

// =============================================
// SERIALIZE USER
// =============================================
// When a user logs in, store only their ID in the session
// This keeps sessions lightweight in Redis
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// =============================================
// DESERIALIZE USER
// =============================================
// When a request comes in with a session ID,
// fetch the full user data from MongoDB
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

// =============================================
// GOOGLE STRATEGY
// =============================================
// This handles the Google OAuth flow
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // Check if user already exists by googleId
        let user = await User.findOne({ googleId: profile.id });

        if (!user) {
          // NEW USER: Create account automatically
          // Extract name from Google profile
          const firstName = profile.name?.givenName || profile.displayName.split(' ')[0];
          const lastName = profile.name?.familyName || profile.displayName.split(' ').slice(1).join(' ') || '';

          user = await User.create({
            googleId: profile.id,
            email: profile.emails[0].value,
            firstName: firstName,
            lastName: lastName,
            profilePicture: profile.photos[0]?.value || '', // May be undefined
            role: 'student', // All new users start as students
            isEmailVerified: true, // Google already verified the email
          });

          console.log(`✅ New user created: ${user.email}`);
        }

        // Update last login
        await user.updateLastLogin();

        return done(null, user);
      } catch (err) {
        console.error('Passport Google Strategy Error:', err);
        return done(err, null);
      }
    }
  )
);

module.exports = passport;