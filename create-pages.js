// Script to create placeholder page files
// Run with: node create-pages.js

const fs = require('fs');
const path = require('path');

const pages = [
  // Candidate pages
  { path: 'frontend/src/pages/candidate/ChallengeDetail.jsx', component: 'ChallengeDetail' },
  { path: 'frontend/src/pages/candidate/MySubmissions.jsx', component: 'MySubmissions' },
  { path: 'frontend/src/pages/candidate/MyBadges.jsx', component: 'MyBadges' },
  { path: 'frontend/src/pages/candidate/Profile.jsx', component: 'Profile' },
  
  // Recruiter pages
  { path: 'frontend/src/pages/recruiter/Dashboard.jsx', component: 'RecruiterDashboard' },
  { path: 'frontend/src/pages/recruiter/CandidateSearch.jsx', component: 'CandidateSearch' },
  { path: 'frontend/src/pages/recruiter/CandidateProfile.jsx', component: 'CandidateProfile' },
  { path: 'frontend/src/pages/recruiter/ReviewSubmission.jsx', component: 'ReviewSubmission' },
  
  // Admin pages
  { path: 'frontend/src/pages/admin/Dashboard.jsx', component: 'AdminDashboard' },
  { path: 'frontend/src/pages/admin/ManageSkills.jsx', component: 'ManageSkills' },
  { path: 'frontend/src/pages/admin/ManageChallenges.jsx', component: 'ManageChallenges' },
  { path: 'frontend/src/pages/admin/ManageBadges.jsx', component: 'ManageBadges' },
  { path: 'frontend/src/pages/admin/ManageCompanies.jsx', component: 'ManageCompanies' },
  { path: 'frontend/src/pages/admin/ManageUsers.jsx', component: 'ManageUsers' },
  { path: 'frontend/src/pages/admin/ImportChallenges.jsx', component: 'ImportChallenges' },
  
  // Public pages
  { path: 'frontend/src/pages/public/PublicProfile.jsx', component: 'PublicProfile' },
  { path: 'frontend/src/pages/public/Leaderboard.jsx', component: 'Leaderboard' },
];

const template = (componentName) => `import React from 'react';

const ${componentName} = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="card">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">${componentName}</h1>
        <p className="text-gray-600">
          This page is under construction. The full implementation includes:
        </p>
        <ul className="list-disc list-inside mt-4 space-y-2 text-gray-700">
          <li>Complete UI components</li>
          <li>API integration</li>
          <li>Real-time data updates</li>
          <li>Interactive features</li>
        </ul>
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> This is a placeholder. Refer to the backend API routes and 
            other implemented pages for patterns to complete this page.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ${componentName};
`;

pages.forEach(({ path: filePath, component }) => {
  const fullPath = path.join(__dirname, filePath);
  const dir = path.dirname(fullPath);
  
  // Create directory if it doesn't exist
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  // Create file if it doesn't exist
  if (!fs.existsSync(fullPath)) {
    fs.writeFileSync(fullPath, template(component));
    console.log(`✓ Created ${filePath}`);
  } else {
    console.log(`- Skipped ${filePath} (already exists)`);
  }
});

console.log('\n✅ All placeholder pages created!');
