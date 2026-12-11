export const DEFAULT_COUNTRY = 'India';
export const DEFAULT_STATE = 'Tamil Nadu';

export const INDIA_LOCATIONS = [
  {
    state: 'Tamil Nadu',
    cities: [
      {
        name: 'Coimbatore',
        areas: [
          'RS Puram',
          'Gandhipuram',
          'Peelamedu',
          'Saibaba Colony',
          'Race Course',
          'Singanallur',
          'Saravanampatti',
          'Vadavalli',
        ],
      },
      {
        name: 'Chennai',
        areas: [
          'Anna Nagar',
          'T. Nagar',
          'Adyar',
          'Velachery',
          'Tambaram',
          'Porur',
          'OMR / Sholinganallur',
          'Mylapore',
        ],
      },
      {
        name: 'Madurai',
        areas: [
          'Anna Nagar',
          'KK Nagar',
          'Tallakulam',
          'Simmakkal',
          'Thirunagar',
          'Mattuthavani',
        ],
      },
      {
        name: 'Tiruppur',
        areas: ['Avinashi Road', 'Kumaran Road', 'Palladam Road', 'Dharapuram Road', 'PN Road'],
      },
      {
        name: 'Salem',
        areas: ['Fairlands', 'Hasthampatti', 'Five Roads', 'Suramangalam', 'Ammapet'],
      },
      {
        name: 'Erode',
        areas: ['Perundurai Road', 'Brough Road', 'Sampath Nagar', 'Veerappanchatram', 'Thindal'],
      },
      {
        name: 'Trichy',
        areas: ['Thillai Nagar', 'Cantonment', 'Srirangam', 'KK Nagar', 'Woraiyur'],
      },
      {
        name: 'Tirunelveli',
        areas: ['Palayamkottai', 'Vannarpettai', 'Melapalayam', 'Tirunelveli Junction', 'NGO Colony'],
      },
      {
        name: 'Thanjavur',
        areas: ['Medical College Road', 'Membalam', 'New Bus Stand', 'Srinivasapuram'],
      },
      {
        name: 'Vellore',
        areas: ['Katpadi', 'Gandhi Nagar', 'Sathuvachari', 'Bagayam'],
      },
      {
        name: 'Dindigul',
        areas: ['Begambur', 'NGO Colony', 'Nagal Nagar', 'SP Colony'],
      },
      {
        name: 'Karur',
        areas: ['Kovai Road', 'Vengamedu', 'Thanthonimalai', 'Gandhigramam'],
      },
      {
        name: 'Pollachi',
        areas: ['Mahalingapuram', 'Vadugapalayam', 'New Scheme Road', 'Makkinampatti'],
      },
      {
        name: 'Mettupalayam',
        areas: ['Ooty Main Road', 'Karamadai', 'Mahadevapuram', 'Chikkadasampalayam'],
      },
      {
        name: 'Ooty',
        areas: ['Charing Cross', 'Coonoor Road', 'Fingerpost', 'Elk Hill'],
      },
      {
        name: 'Hosur',
        areas: ['Bagalur Road', 'Mookandapalli', 'SIPCOT', 'Mathigiri'],
      },
      {
        name: 'Kanchipuram',
        areas: ['Ennaikaran', 'Pillaiyarpalayam', 'Orikkai', 'Collectorate Nagar'],
      },
      {
        name: 'Nagercoil',
        areas: ['Vadasery', 'Kottar', 'Chettikulam', 'Parvathipuram'],
      },
    ],
  },
  {
    state: 'Karnataka',
    cities: [
      { name: 'Bengaluru', areas: ['Indiranagar', 'Koramangala', 'Whitefield', 'Jayanagar', 'HSR Layout'] },
      { name: 'Mysuru', areas: ['VV Mohalla', 'Gokulam', 'Saraswathipuram', 'Jayalakshmipuram'] },
    ],
  },
  {
    state: 'Kerala',
    cities: [
      { name: 'Kochi', areas: ['Edappally', 'Kakkanad', 'Aluva', 'MG Road', 'Fort Kochi'] },
      { name: 'Thiruvananthapuram', areas: ['Technopark', 'Kowdiar', 'Pattom', 'Vazhuthacaud'] },
    ],
  },
  {
    state: 'Telangana',
    cities: [
      { name: 'Hyderabad', areas: ['Madhapur', 'Gachibowli', 'Banjara Hills', 'Jubilee Hills', 'Secunderabad'] },
    ],
  },
  {
    state: 'Maharashtra',
    cities: [
      { name: 'Mumbai', areas: ['Andheri', 'Bandra', 'Powai', 'Dadar', 'Thane'] },
      { name: 'Pune', areas: ['Kothrud', 'Hinjewadi', 'Viman Nagar', 'Baner', 'Shivajinagar'] },
    ],
  },
  {
    state: 'Delhi NCR',
    cities: [
      { name: 'New Delhi', areas: ['Dwarka', 'Rohini', 'Saket', 'South Extension', 'Karol Bagh'] },
      { name: 'Gurugram', areas: ['DLF Phase 1-5', 'Sohna Road', 'Sector 56', 'Cyber City'] },
    ],
  },
];

export const getCitiesByState = (stateName = DEFAULT_STATE) => {
  const found = INDIA_LOCATIONS.find(
    (s) => s.state.toLowerCase() === String(stateName).trim().toLowerCase()
  );
  return found ? found.cities : [];
};

export const getAreasByCity = (cityName, stateName = '') => {
  const target = String(cityName || '').trim().toLowerCase();
  if (!target) return [];

  const statesToSearch = stateName
    ? INDIA_LOCATIONS.filter((s) => s.state.toLowerCase() === stateName.trim().toLowerCase())
    : INDIA_LOCATIONS;

  for (const stateEntry of statesToSearch) {
    const cityEntry = stateEntry.cities.find((c) => c.name.toLowerCase() === target);
    if (cityEntry) return cityEntry.areas;
  }
  return [];
};
