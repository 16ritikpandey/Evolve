// Made-up people and projects for the public demo. Fixed ids let the seed run again safely.
const id = (n) => `de0000000000000000000${String(n).padStart(3, '0')}`;
const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

const demoUserIds = { student: id(1), mentor: id(2), investor: id(3) };
const email = (name) => `${name}@demo.evolve.invalid`;
const person = (gender) => ({ gender, profileImage: `/${gender}.jpg`, hasCompletedOnboarding: true });

const users = [
  {
    _id: demoUserIds.student, name: 'Demo Student', email: email('student'), isDemo: true, role: 'student', ...person('male'),
    college: 'Example Institute of Technology', location: 'Delhi',
    bio: 'Demo account. Sample data only.', skills: ['React', 'Node.js', 'MongoDB'],
  },
  {
    _id: demoUserIds.mentor, name: 'Demo Mentor', email: email('mentor'), isDemo: true, role: 'mentor', ...person('female'),
    college: 'Example Institute of Technology', company: 'Example Labs', category: 'Engineering',
    bio: 'Demo account. Sample data only.', skills: ['System Design', 'Node.js', 'MongoDB'],
    expertise: ['Backend architecture', 'API design', 'Code review'],
  },
  {
    _id: demoUserIds.investor, name: 'Demo Investor', email: email('investor'), isDemo: true, role: 'investor', ...person('male'),
    firmName: 'Example Ventures', ticketSize: '5L - 25L', sectorsOfInterest: ['EdTech', 'HealthTech', 'AI/ML'],
    targetStages: ['prototype', 'mvp'], investmentThesis: 'Student teams with a working prototype.',
    bio: 'Demo account. Sample data only.',
  },
  {
    _id: id(11), name: 'Meera (Sample Mentor)', email: email('meera'), role: 'mentor', ...person('female'),
    company: 'Sample Health', category: 'Engineering', location: 'Bengaluru',
    bio: 'Sample profile. Builds machine learning models for medical images.',
    skills: ['Python', 'PyTorch', 'Computer Vision'], expertise: ['Medical imaging', 'Model evaluation', 'Edge AI'],
  },
  {
    _id: id(12), name: 'Kabir (Sample Mentor)', email: email('kabir'), role: 'mentor', ...person('male'),
    company: 'Sample Studio', category: 'Product & Design', location: 'Mumbai',
    bio: 'Sample profile. Designs learning apps for school and college students.',
    skills: ['Figma', 'User Research', 'Prototyping'], expertise: ['EdTech products', 'Onboarding', 'Usability testing'],
  },
  {
    _id: id(13), name: 'Farah (Sample Mentor)', email: email('farah'), role: 'mentor', ...person('female'),
    company: 'Sample Growth', category: 'Business & Growth', location: 'Pune',
    bio: 'Sample profile. Helps early teams find their first customers and set a price.',
    skills: ['Go-to-market', 'Pricing', 'Sales'], expertise: ['Customer interviews', 'B2B sales', 'Fundraising'],
  },
  {
    _id: id(14), name: 'Dev (Sample Mentor)', email: email('dev'), role: 'mentor', ...person('male'),
    company: 'Sample Devices', category: 'Engineering', location: 'Chennai',
    bio: 'Sample profile. Works on low power sensors and the servers behind them.',
    skills: ['C++', 'MQTT', 'AWS'], expertise: ['IoT hardware', 'Embedded systems', 'Data pipelines'],
  },
  {
    _id: id(21), name: 'Isha (Sample Student)', email: email('isha'), role: 'student', ...person('female'),
    college: 'Example Institute of Technology', bio: 'Sample profile. Likes turning rough ideas into clear screens.',
    skills: ['Figma', 'React', 'Tailwind CSS'],
  },
  {
    _id: id(22), name: 'Arnav (Sample Student)', email: email('arnav'), role: 'student', ...person('male'),
    college: 'Sample State University', bio: 'Sample profile. Trains small models that run on phones.',
    skills: ['Python', 'TensorFlow', 'LLM'],
  },
  {
    _id: id(23), name: 'Zoya (Sample Student)', email: email('zoya'), role: 'student', ...person('female'),
    college: 'Sample State University', bio: 'Sample profile. Builds sensor boards and mobile apps.',
    skills: ['Arduino', 'Flutter', 'Firebase'],
  },
];

const projects = [
  {
    _id: id(101), creator: demoUserIds.student, teamMembers: [id(21)], teamSize: 2, visibility: 'public',
    title: 'NoteBridge', tagline: 'Turns lecture recordings into short revision notes',
    description: 'Sample project. Students upload a lecture recording and get a summary, key terms and five practice questions. The web app works end to end; answer quality on noisy audio still needs work.',
    category: 'EdTech', stage: 'prototype', lookingFor: ['mentor', 'team-member', 'investor'],
    tags: ['React', 'Node.js', 'Speech to text', 'LLM'], likes: [id(21), id(22), demoUserIds.mentor],
    bounties: [{
      _id: id(151), title: 'Test summaries on noisy audio', reward: '50 Reputation Points',
      description: 'Record five short lectures with background noise and note where the summary goes wrong.',
    }],
  },
  {
    _id: id(102), creator: demoUserIds.student, visibility: 'mentor_investor',
    title: 'CampusCart', tagline: 'Buy and sell used books inside your college',
    description: 'Sample project. A marketplace limited to one campus, with pickup points and no delivery. Visible only to mentors and investors.',
    category: 'Web Dev', stage: 'mvp', lookingFor: ['investor', 'mentor'],
    tags: ['MongoDB', 'Express', 'React', 'Payments'], likes: [demoUserIds.investor],
  },
  {
    _id: id(103), creator: id(22), teamMembers: [id(21)], teamSize: 2, visibility: 'public',
    title: 'SkinCheck Lite', tagline: 'Offline skin photo screening for rural clinics',
    description: 'Sample project. A small vision model runs on the phone and tells a health worker which photos a doctor should see first. It does not give a diagnosis.',
    category: 'HealthTech', stage: 'prototype', lookingFor: ['mentor', 'investor'],
    tags: ['TensorFlow Lite', 'Computer Vision', 'Android'], likes: [demoUserIds.mentor, demoUserIds.investor],
  },
  {
    _id: id(104), creator: id(23), visibility: 'public',
    title: 'TankWatch', tagline: 'Water level alerts for hostel tanks',
    description: 'Sample project. A low cost sensor sends the tank level over MQTT and warns the hostel before the water runs out.',
    category: 'IoT', stage: 'mvp', lookingFor: ['co-founder', 'investor', 'feedback'],
    tags: ['ESP32', 'MQTT', 'Flutter'], likes: [demoUserIds.student],
  },
];

const connections = [
  { _id: id(201), from: demoUserIds.student, to: demoUserIds.mentor, projectId: id(101), type: 'mentor-request', status: 'accepted', message: 'Could you review how NoteBridge handles long recordings?' },
  { _id: id(202), from: id(22), to: demoUserIds.mentor, projectId: id(103), type: 'mentor-request', status: 'pending', message: 'We need advice on testing the model fairly.' },
  { _id: id(203), from: id(23), to: demoUserIds.student, type: 'peer-request', status: 'pending', message: 'Want to team up for a hackathon?' },
  { _id: id(204), from: demoUserIds.investor, to: demoUserIds.student, projectId: id(102), type: 'investor-interest', status: 'accepted', message: 'I would like to see CampusCart in use.' },
  { _id: id(205), from: demoUserIds.investor, to: id(23), projectId: id(104), type: 'investor-interest', status: 'pending', message: 'How many tanks is this running on?' },
];

const messages = [
  { _id: id(301), sender: demoUserIds.student, recipient: demoUserIds.mentor, read: true, content: 'Summaries fail for lectures longer than an hour. The request times out.', createdAt: daysAgo(2) },
  { _id: id(302), sender: demoUserIds.mentor, recipient: demoUserIds.student, read: true, content: 'Move the work to a background job and let the page poll for the result.', createdAt: daysAgo(1.9) },
  { _id: id(303), sender: demoUserIds.student, recipient: demoUserIds.mentor, read: false, content: 'That worked. I will add a progress bar next.', createdAt: daysAgo(1) },
  { _id: id(304), sender: demoUserIds.investor, recipient: demoUserIds.student, read: false, content: 'Can you share how many books were sold on CampusCart last month?', createdAt: daysAgo(0.5) },
];

const comments = [
  { _id: id(401), project: id(101), author: demoUserIds.mentor, content: 'Show the transcript next to the summary so students can check it.' },
  { _id: id(402), project: id(101), author: id(21), content: 'I can design the practice question screen this week.' },
  { _id: id(403), project: id(104), author: demoUserIds.student, content: 'Does the sensor keep readings when the Wi-Fi drops?' },
];

const pulsePosts = [
  { _id: id(501), author: demoUserIds.student, project: id(101), postType: 'update', headline: 'Long lectures now run as background jobs', body: 'The upload returns at once and the page shows progress while the summary is made.', tags: ['nodejs', 'queues'], upvotes: [demoUserIds.mentor, id(21)], createdAt: daysAgo(1) },
  { _id: id(502), author: id(22), project: id(103), postType: 'help', urgency: 'medium', headline: 'How do we test a model on different phone cameras?', body: 'Accuracy drops on older phones. We have photos from only two devices.', tags: ['ml', 'testing'], createdAt: daysAgo(2) },
  { _id: id(503), author: demoUserIds.mentor, postType: 'insight', headline: 'Write the API contract before the code', body: 'Agree on requests, responses and errors first. Frontend and backend can then move at the same time.', tags: ['api', 'teamwork'], upvotes: [demoUserIds.student], createdAt: daysAgo(3) },
];

const pulseReplies = [
  { _id: id(551), post: id(502), author: demoUserIds.mentor, content: 'Report results per device, and collect a few photos from each new phone before adding training data.' },
];

const watchlist = [
  { _id: id(601), investor: demoUserIds.investor, project: id(103) },
  { _id: id(602), investor: demoUserIds.investor, project: id(102) },
];

const learningGoals = [
  { _id: id(701), user: demoUserIds.student, skill: 'React', target: 5 },
  { _id: id(702), user: demoUserIds.student, skill: 'Node.js', target: 3 },
];

const notes = [
  { _id: id(801), mentor: demoUserIds.mentor, mentee: demoUserIds.student, content: 'Check the background job design in the next call.' },
];

const notifications = [
  { _id: id(901), recipient: demoUserIds.student, sender: demoUserIds.mentor, type: 'comment', project: id(101), comment: id(401) },
  { _id: id(902), recipient: demoUserIds.student, sender: demoUserIds.mentor, type: 'connection_accepted' },
  { _id: id(903), recipient: demoUserIds.mentor, sender: id(22), type: 'connection_request' },
];

module.exports = {
  demoUserIds,
  demoProjectIds: projects.map((p) => p._id),
  collections: {
    User: users,
    Project: projects,
    Connection: connections,
    Message: messages,
    Comment: comments,
    PulsePost: pulsePosts,
    PulseReply: pulseReplies,
    Watchlist: watchlist,
    LearningGoal: learningGoals,
    Note: notes,
    Notification: notifications,
  },
};
