import { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, MapPin, Phone, User } from 'lucide-react';
import Alert from '../common/Alert';
import Button from '../common/Button';
import InputField from '../common/InputField';
import LocationSelector from '../common/LocationSelector';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INDIAN_PHONE_REGEX = /^(\+91[\-\s]?)?[6-9]\d{9}$/;

function RegisterForm({ onSubmit, isLoading = false, serverError = '' }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '+91 ',
    state: 'Tamil Nadu',
    city: 'Coimbatore',
    area: '',
    address: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const validate = () => {
    const nextErrors = {};

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      nextErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      nextErrors.email = 'Email is required';
    } else if (!EMAIL_REGEX.test(formData.email.trim())) {
      nextErrors.email = 'Enter a valid email address';
    }

    const cleanedPhone = formData.phone.trim();
    if (!cleanedPhone) {
      nextErrors.phone = 'Mobile number is required';
    } else if (!INDIAN_PHONE_REGEX.test(cleanedPhone)) {
      nextErrors.phone = 'Enter a valid 10-digit Indian mobile number (e.g., +91 98422 41101)';
    }

    if (!formData.city) {
      nextErrors.city = 'Please select your city';
    }

    if (!formData.password) {
      nextErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    }

    if (formData.confirmPassword !== formData.password) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      country: 'India',
      state: formData.state,
      city: formData.city,
      area: formData.area,
      address: formData.address.trim(),
      role: 'customer',
      password: formData.password,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Alert variant="error" message={serverError} />

      <InputField
        id="register-name"
        name="name"
        label="Full Name"
        value={formData.name}
        onChange={handleChange}
        placeholder="e.g., Karthikeya R."
        icon={User}
        error={errors.name}
        autoComplete="name"
        required
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          id="register-email"
          name="email"
          type="email"
          label="Email Address"
          value={formData.email}
          onChange={handleChange}
          placeholder="you@example.in"
          icon={Mail}
          error={errors.email}
          autoComplete="email"
          required
        />

        <InputField
          id="register-phone"
          name="phone"
          type="tel"
          label="Mobile Number (+91)"
          value={formData.phone}
          onChange={handleChange}
          placeholder="+91 98422 41101"
          icon={Phone}
          error={errors.phone}
          autoComplete="tel"
          required
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
        <LocationSelector
          stateValue={formData.state}
          cityValue={formData.city}
          areaValue={formData.area}
          onChange={({ state, city, area }) => {
            setFormData((prev) => ({ ...prev, state, city, area }));
            if (errors.city) setErrors((prev) => ({ ...prev, city: '' }));
          }}
          required
        />
        {errors.city && <p className="mt-1.5 text-xs text-rose-600">{errors.city}</p>}
      </div>

      <InputField
        id="register-address"
        name="address"
        label="Door No. & Street Address"
        value={formData.address}
        onChange={handleChange}
        placeholder="e.g., 42 DB Road, RS Puram"
        icon={MapPin}
        error={errors.address}
        autoComplete="street-address"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          id="register-password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          label="Password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Min. 6 characters"
          icon={Lock}
          error={errors.password}
          autoComplete="new-password"
          required
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="rounded p-1 text-slate-400 hover:text-slate-600"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />

        <InputField
          id="register-confirm-password"
          name="confirmPassword"
          type={showPassword ? 'text' : 'password'}
          label="Confirm Password"
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="Re-enter password"
          icon={Lock}
          error={errors.confirmPassword}
          autoComplete="new-password"
          required
        />
      </div>

      <Button type="submit" isLoading={isLoading} className="w-full">
        {isLoading ? 'Creating Customer Account...' : 'Create Customer Account'}
      </Button>
    </form>
  );
}

export default RegisterForm;
