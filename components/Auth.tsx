import React, { useState } from 'react';
import { GoogleIcon, FacebookIcon, AppleIcon } from './icons';

interface SignUpData {
    firstName: string;
    lastName: string;
    email: string;
    dob: { day: number; month: string; year: number };
    gender: 'Male' | 'Female' | 'Custom';
    customGender?: string;
}

interface AuthProps {
  onLoginSuccess: () => void;
  onSignUpSuccess: (data: SignUpData) => void;
}

const SocialButton: React.FC<{ icon: React.ReactNode; provider: string; onClick: () => void; }> = ({ icon, provider, onClick }) => (
    <button onClick={onClick} className="w-full flex items-center justify-center space-x-2 bg-brand-surface-light hover:bg-brand-surface-light/80 text-white font-bold py-3 px-4 rounded-lg transition duration-300">
        {icon}
        <span>Continue with {provider}</span>
    </button>
);

const Auth: React.FC<AuthProps> = ({ onLoginSuccess, onSignUpSuccess }) => {
  const [view, setView] = useState<'signIn' | 'signUp' | 'forgotPassword'>('signIn');
  
  // Sign In State
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  // Sign Up State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [dobDay, setDobDay] = useState(1);
  const [dobMonth, setDobMonth] = useState('Jan');
  const [dobYear, setDobYear] = useState(new Date().getFullYear() - 18);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Custom'>('Female');
  const [customGender, setCustomGender] = useState('');

  // Forgot Password State
  const [resetEmail, setResetEmail] = useState('');
  const [resetEmailSent, setResetEmailSent] = useState(false);

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (signInEmail && signInPassword) {
      // Simulate successful login
      onLoginSuccess();
    } else {
      alert("Please enter both email and password.");
    }
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !signUpEmail || !signUpPassword) {
        alert("Please fill out all required fields.");
        return;
    }
    if (gender === 'Custom' && !customGender) {
        alert("Please specify your gender.");
        return;
    }
    onSignUpSuccess({
        firstName,
        lastName,
        email: signUpEmail,
        dob: { day: dobDay, month: dobMonth, year: dobYear },
        gender,
        customGender: gender === 'Custom' ? customGender : undefined,
    });
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (resetEmail) {
      // Simulate sending a reset link
      setResetEmailSent(true);
    } else {
        alert("Please enter your email address.");
    }
  };

  const inputStyles = "w-full bg-brand-surface-light p-3 rounded-md focus:outline-none focus:ring-2 focus:ring-brand-primary text-brand-text-primary";
  const buttonStyles = "w-full bg-brand-primary hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed";
  const linkStyles = "text-sm text-brand-secondary hover:underline cursor-pointer";
  
  const years = Array.from({ length: 100 }, (_, i) => new Date().getFullYear() - i - 13);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const days = Array.from({ length: 31 }, (_, i) => i + 1);

  const renderSignIn = () => (
    <>
        <form onSubmit={handleSignIn} className="space-y-4">
            <input type="email" placeholder="Email Address" value={signInEmail} onChange={(e) => setSignInEmail(e.target.value)} className={inputStyles} required />
            <input type="password" placeholder="Password" value={signInPassword} onChange={(e) => setSignInPassword(e.target.value)} className={inputStyles} required />
            <button type="submit" className={buttonStyles}>Sign In</button>
        </form>
        <div className="text-center mt-4">
            <span onClick={() => setView('forgotPassword')} className={linkStyles}>Forgot Password?</span>
        </div>
        <div className="flex items-center my-6">
            <hr className="flex-grow border-brand-surface-light" />
            <span className="mx-4 text-brand-text-secondary text-sm">or</span>
            <hr className="flex-grow border-brand-surface-light" />
        </div>
        <div className="space-y-3">
            <SocialButton icon={<GoogleIcon className="w-5 h-5"/>} provider="Google" onClick={onLoginSuccess} />
            <SocialButton icon={<FacebookIcon className="w-5 h-5"/>} provider="Facebook" onClick={onLoginSuccess} />
            <SocialButton icon={<AppleIcon className="w-5 h-5"/>} provider="Apple" onClick={onLoginSuccess} />
        </div>
        <p className="text-center text-sm text-brand-text-secondary mt-6">
            Don't have an account?{' '}
            <span onClick={() => setView('signUp')} className={linkStyles}>Create new account</span>
        </p>
    </>
  );

  const renderSignUp = () => (
    <form onSubmit={handleSignUp} className="space-y-4">
      <div className="flex gap-4">
          <input type="text" placeholder="First Name" value={firstName} onChange={e => setFirstName(e.target.value)} className={inputStyles} required/>
          <input type="text" placeholder="Last Name" value={lastName} onChange={e => setLastName(e.target.value)} className={inputStyles} required/>
      </div>
      <input type="email" placeholder="Email Address" value={signUpEmail} onChange={e => setSignUpEmail(e.target.value)} className={inputStyles} required />
      <input type="password" placeholder="New Password" value={signUpPassword} onChange={e => setSignUpPassword(e.target.value)} className={inputStyles} required />
      
      <div>
        <label className="text-xs text-brand-text-secondary">Date of birth</label>
        <div className="flex gap-2 mt-1">
            <select value={dobMonth} onChange={e => setDobMonth(e.target.value)} className={inputStyles}><>
                {months.map(m => <option key={m} value={m}>{m}</option>)}
            </></select>
            <select value={dobDay} onChange={e => setDobDay(Number(e.target.value))} className={inputStyles}><>
                {days.map(d => <option key={d} value={d}>{d}</option>)}
            </></select>
            <select value={dobYear} onChange={e => setDobYear(Number(e.target.value))} className={inputStyles}><>
                {years.map(y => <option key={y} value={y}>{y}</option>)}
            </></select>
        </div>
      </div>

       <div>
        <label className="text-xs text-brand-text-secondary">Gender</label>
        <div className="flex gap-2 mt-1">
            <label className={`${inputStyles} flex-1 flex items-center justify-between cursor-pointer`}><span >Female</span> <input type="radio" name="gender" value="Female" checked={gender === 'Female'} onChange={() => setGender('Female')} className="form-radio text-brand-primary focus:ring-brand-primary bg-brand-surface-light border-brand-text-secondary" /></label>
            <label className={`${inputStyles} flex-1 flex items-center justify-between cursor-pointer`}><span >Male</span> <input type="radio" name="gender" value="Male" checked={gender === 'Male'} onChange={() => setGender('Male')} className="form-radio text-brand-primary focus:ring-brand-primary bg-brand-surface-light border-brand-text-secondary" /></label>
            <label className={`${inputStyles} flex-1 flex items-center justify-between cursor-pointer`}><span >Custom</span> <input type="radio" name="gender" value="Custom" checked={gender === 'Custom'} onChange={() => setGender('Custom')} className="form-radio text-brand-primary focus:ring-brand-primary bg-brand-surface-light border-brand-text-secondary" /></label>
        </div>
      </div>
      
      {gender === 'Custom' && (
          <div className="animate-fade-in">
              <input type="text" placeholder="Your pronoun" value={customGender} onChange={e => setCustomGender(e.target.value)} className={inputStyles} />
              <p className="text-xs text-brand-text-secondary mt-1">Your pronoun is visible to everyone.</p>
          </div>
      )}

      <p className="text-xs text-brand-text-secondary">By clicking Sign Up, you agree to our <span className="text-brand-secondary">Terms</span>, <span className="text-brand-secondary">Privacy Policy</span> and <span className="text-brand-secondary">Cookies Policy</span>.</p>

      <button type="submit" className={buttonStyles}>Sign Up</button>
      <p className="text-center text-sm text-brand-text-secondary">
        Already have an account?{' '}
        <span onClick={() => setView('signIn')} className={linkStyles}>Sign In</span>
      </p>
    </form>
  );

  const renderForgotPassword = () => (
    resetEmailSent ? (
        <div className="text-center">
            <p className="text-brand-text-primary mb-4">If an account with that email exists, a password reset link has been sent.</p>
            <button onClick={() => { setResetEmailSent(false); setView('signIn'); }} className={buttonStyles}>Back to Sign In</button>
        </div>
    ) : (
      <form onSubmit={handleForgotPassword} className="space-y-6">
        <p className="text-sm text-center text-brand-text-secondary">Enter your email and we'll send you a link to get back into your account.</p>
        <input type="email" placeholder="Email Address" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} className={inputStyles} required />
        <button type="submit" className={buttonStyles}>Send Reset Link</button>
        <p className="text-center"><span onClick={() => setView('signIn')} className={linkStyles}>Back to Sign In</span></p>
      </form>
    )
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg p-4 animate-fade-in">
        <div className="w-full max-w-md bg-brand-surface p-8 rounded-lg shadow-2xl z-10">
            <h1 className="text-4xl font-bold text-center text-brand-secondary mb-2">N</h1>
            <h2 className="text-xl font-semibold text-center text-brand-text-primary mb-8">
                {view === 'signIn' && "Welcome to the Digital Economy"}
                {view === 'signUp' && 'Create a New Account'}
                {view === 'forgotPassword' && 'Find Your Account'}
            </h2>
            
            {view === 'signIn' && renderSignIn()}
            {view === 'signUp' && renderSignUp()}
            {view === 'forgotPassword' && renderForgotPassword()}
        </div>
    </div>
  );
};

export default Auth;
