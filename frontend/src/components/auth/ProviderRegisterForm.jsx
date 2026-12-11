import { useEffect, useState } from 'react';
import {
  Briefcase,
  Eye,
  EyeOff,
  FileCheck2,
  Image as ImageIcon,
  IndianRupee,
  Lock,
  Mail,
  MapPin,
  Phone,
  Shield,
  User,
} from 'lucide-react';
import { getCategories } from '../../api/categoryApi';
import { useLocationSelection } from '../../hooks/useLocationSelection';
import { WORKING_DAYS } from '../../utils/formatters';
import Alert from '../common/Alert';
import Button from '../common/Button';
import InputField from '../common/InputField';
import LocationSelector from '../common/LocationSelector';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INDIAN_PHONE_REGEX = /^(\+91[\-\s]?)?[6-9]\d{9}$/;

function ProviderRegisterForm({ onSubmit, isLoading = false, serverError = '' }) {
  const { locationsTree } = useLocationSelection();
  const [categories, setCategories] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '+91 ',
    password: '',
    profileImage: '',
    primaryCategory: '',
    skills: '',
    experience: '2',
    expectedCharges: '299',
    state: 'Tamil Nadu',
    city: 'Coimbatore',
    area: 'RS Puram',
    address: '',
    selectedAreas: ['RS Puram', 'Coimbatore'],
    customAreas: '',
    bio: '',
    workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    startTime: '08:00',
    endTime: '20:00',
    idProof: '',
    certificate: '',
    experienceProof: '',
  });

  useEffect(() => {
    getCategories()
      .then((res) => {
        const list = res.data?.categories || [];
        setCategories(list);
        if (list.length > 0) {
          setFormData((prev) => ({ ...prev, primaryCategory: prev.primaryCategory || list[0]._id }));
        }
      })
      .catch(() => {});
  }, []);

  const currentStateObj = locationsTree.find(
    (s) => s.state.toLowerCase() === formData.state.toLowerCase()
  );
  const currentCityObj = currentStateObj?.cities?.find(
    (c) => c.name.toLowerCase() === formData.city.toLowerCase()
  );
  const availableAreas = currentCityObj?.areas || [];

  const handleField = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const toggleDay = (day) => {
    setFormData((prev) => ({
      ...prev,
      workingDays: prev.workingDays.includes(day)
        ? prev.workingDays.filter((d) => d !== day)
        : [...prev.workingDays, day],
    }));
  };

  const toggleServiceArea = (areaName) => {
    setFormData((prev) => ({
      ...prev,
      selectedAreas: prev.selectedAreas.includes(areaName)
        ? prev.selectedAreas.filter((a) => a !== areaName)
        : [...prev.selectedAreas, areaName],
    }));
  };

  const validate = () => {
    const next = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      next.name = 'Full name is required (min 2 characters)';
    }
    if (!EMAIL_REGEX.test(formData.email.trim())) {
      next.email = 'Valid email address is required';
    }
    if (!INDIAN_PHONE_REGEX.test(formData.phone.trim())) {
      next.phone = 'Enter a valid +91 10-digit Indian mobile number';
    }
    if (!formData.password || formData.password.length < 6) {
      next.password = 'Password must be at least 6 characters';
    }
    if (!formData.city) {
      next.city = 'Please select your primary city';
    }
    if (!formData.address.trim()) {
      next.address = 'Full address is required';
    }
    if (!formData.skills.trim()) {
      next.skills = 'Enter at least one skill or specialization';
    }
    if (formData.workingDays.length === 0) {
      next.workingDays = 'Select at least one working day';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const selectedCat = categories.find((c) => c._id === formData.primaryCategory);
    const extraAreas = formData.customAreas
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean);
    const combinedAreas = Array.from(
      new Set([
        ...formData.selectedAreas,
        ...extraAreas,
        formData.area,
        formData.city,
      ].filter(Boolean))
    );

    onSubmit({
      role: 'provider',
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      password: formData.password,
      profileImage: formData.profileImage.trim(),
      country: 'India',
      state: formData.state,
      city: formData.city,
      area: formData.area,
      address: formData.address.trim(),
      primaryCategory: formData.primaryCategory || undefined,
      serviceCategoryName: selectedCat?.name || '',
      skills: formData.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      experience: Number(formData.experience) || 0,
      expectedCharges: Number(formData.expectedCharges) || 0,
      bio: formData.bio.trim(),
      serviceAreas: combinedAreas,
      availability: {
        days: formData.workingDays,
        startTime: formData.startTime,
        endTime: formData.endTime,
        isAvailable: true,
      },
      documents: {
        idProof: formData.idProof.trim(),
        certificate: formData.certificate.trim(),
        experienceProof: formData.experienceProof.trim(),
      },
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <Alert variant="error" message={serverError} />

      {/* 1. Personal & Account Details */}
      <div className="space-y-4">
        <h3 className="border-b border-slate-100 pb-2 text-xs font-bold tracking-wide text-navy-900 uppercase">
          1. Personal &amp; Account Details
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            id="pro-reg-name"
            name="name"
            label="Full Name"
            icon={User}
            value={formData.name}
            onChange={handleField}
            placeholder="e.g., Karthikeyan Sundaram"
            error={errors.name}
            required
          />
          <InputField
            id="pro-reg-email"
            name="email"
            type="email"
            label="Email Address"
            icon={Mail}
            value={formData.email}
            onChange={handleField}
            placeholder="karthik@example.in"
            error={errors.email}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            id="pro-reg-phone"
            name="phone"
            type="tel"
            label="Mobile Number (+91)"
            icon={Phone}
            value={formData.phone}
            onChange={handleField}
            placeholder="+91 98422 41101"
            error={errors.phone}
            required
          />
          <InputField
            id="pro-reg-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            label="Password"
            icon={Lock}
            value={formData.password}
            onChange={handleField}
            placeholder="Min. 6 characters"
            error={errors.password}
            required
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="rounded p-1 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />
        </div>

        <InputField
          id="pro-reg-photo"
          name="profileImage"
          label="Profile Photo URL (Optional)"
          icon={ImageIcon}
          value={formData.profileImage}
          onChange={handleField}
          placeholder="https://..."
        />
      </div>

      {/* 2. Trade & Expertise */}
      <div className="space-y-4">
        <h3 className="border-b border-slate-100 pb-2 text-xs font-bold tracking-wide text-navy-900 uppercase">
          2. Service Category &amp; Experience
        </h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="pro-reg-cat"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Service Category
            </label>
            <select
              id="pro-reg-cat"
              name="primaryCategory"
              value={formData.primaryCategory}
              onChange={handleField}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:outline-none"
            >
              {categories.length === 0 && <option value="">Loading categories...</option>}
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <InputField
            id="pro-reg-exp"
            name="experience"
            type="number"
            label="Years of Experience"
            icon={Briefcase}
            value={formData.experience}
            onChange={handleField}
            placeholder="5"
          />

          <InputField
            id="pro-reg-charges"
            name="expectedCharges"
            type="number"
            label="Expected Service Charge (₹)"
            icon={IndianRupee}
            value={formData.expectedCharges}
            onChange={handleField}
            placeholder="299"
          />
        </div>

        <InputField
          id="pro-reg-skills"
          name="skills"
          label="Skills & Specializations (comma separated)"
          value={formData.skills}
          onChange={handleField}
          placeholder="e.g., Pipe Leakage Repair, Tap Fitting, Drainage Cleaning"
          error={errors.skills}
          required
        />

        <div>
          <label htmlFor="pro-reg-bio" className="mb-1.5 block text-sm font-medium text-slate-700">
            Short Professional Description
          </label>
          <textarea
            id="pro-reg-bio"
            name="bio"
            rows={3}
            value={formData.bio}
            onChange={handleField}
            placeholder="Briefly describe your trade background, tools, and service quality..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
          />
        </div>
      </div>

      {/* 3. Location & Service Areas */}
      <div className="space-y-4">
        <h3 className="border-b border-slate-100 pb-2 text-xs font-bold tracking-wide text-navy-900 uppercase">
          3. Location &amp; Service Areas
        </h3>
        <LocationSelector
          showCountry
          stateValue={formData.state}
          cityValue={formData.city}
          areaValue={formData.area}
          onChange={({ state, city, area }) => {
            setFormData((prev) => ({
              ...prev,
              state,
              city,
              area,
              selectedAreas: [area, city].filter(Boolean),
            }));
            if (errors.city) setErrors((prev) => ({ ...prev, city: '' }));
          }}
          required
        />
        {errors.city && <p className="text-xs text-rose-600">{errors.city}</p>}

        <InputField
          id="pro-reg-address"
          name="address"
          label="Full Workshop / Residential Address"
          icon={MapPin}
          value={formData.address}
          onChange={handleField}
          placeholder="e.g., 42 DB Road, RS Puram, Coimbatore"
          error={errors.address}
          required
        />

        {availableAreas.length > 0 && (
          <div>
            <span className="mb-2 block text-xs font-semibold text-slate-700 uppercase">
              Select Areas You Can Serve in {formData.city}
            </span>
            <div className="flex flex-wrap gap-2">
              {availableAreas.map((areaName) => {
                const active = formData.selectedAreas.includes(areaName);
                return (
                  <button
                    key={areaName}
                    type="button"
                    onClick={() => toggleServiceArea(areaName)}
                    className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-accent-500 bg-accent-50 text-accent-600'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {areaName}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <InputField
          id="pro-reg-custom-areas"
          name="customAreas"
          label="Additional Nearby Towns / Areas (Optional, comma separated)"
          value={formData.customAreas}
          onChange={handleField}
          placeholder="e.g., Pollachi, Mettupalayam"
        />
      </div>

      {/* 4. Working Days & Hours */}
      <div className="space-y-4">
        <h3 className="border-b border-slate-100 pb-2 text-xs font-bold tracking-wide text-navy-900 uppercase">
          4. Working Days &amp; Hours
        </h3>
        <div>
          <div className="flex flex-wrap gap-2">
            {WORKING_DAYS.map((day) => {
              const active = formData.workingDays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {day.slice(0, 3)}
                </button>
              );
            })}
          </div>
          {errors.workingDays && (
            <p className="mt-1.5 text-xs text-rose-600">{errors.workingDays}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <InputField
            id="pro-reg-start"
            name="startTime"
            type="time"
            label="Available From"
            value={formData.startTime}
            onChange={handleField}
          />
          <InputField
            id="pro-reg-end"
            name="endTime"
            type="time"
            label="Available Until"
            value={formData.endTime}
            onChange={handleField}
          />
        </div>
      </div>

      {/* 5. Optional Verification Documents (Admin Only) */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-start gap-2.5">
          <Shield className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
          <div>
            <h3 className="text-xs font-bold tracking-wide text-navy-900 uppercase">
              5. Verification Documents (Optional &amp; Confidential)
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Document references are never shown publicly and are accessible only to authorized
              FixMate Admins during approval review.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <InputField
            id="pro-doc-id"
            name="idProof"
            label="Aadhaar / ID Proof Ref"
            icon={FileCheck2}
            value={formData.idProof}
            onChange={handleField}
            placeholder="Last 4 digits or URL"
          />
          <InputField
            id="pro-doc-cert"
            name="certificate"
            label="Trade Certificate Ref"
            icon={FileCheck2}
            value={formData.certificate}
            onChange={handleField}
            placeholder="ITI / Wireman Cert #"
          />
          <InputField
            id="pro-doc-exp"
            name="experienceProof"
            label="Experience Proof Ref"
            icon={FileCheck2}
            value={formData.experienceProof}
            onChange={handleField}
            placeholder="Reference or URL"
          />
        </div>
      </div>

      <Button type="submit" size="lg" isLoading={isLoading} className="w-full">
        {isLoading ? 'Submitting Provider Application...' : 'Submit Service Provider Application'}
      </Button>
    </form>
  );
}

export default ProviderRegisterForm;
