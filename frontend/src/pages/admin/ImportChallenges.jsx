import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Upload, FileText, CheckCircle, AlertCircle, Package } from 'lucide-react';

const ImportChallenges = () => {
  const [file, setFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [packs, setPacks] = useState([]);

  useEffect(() => {
    fetchPacks();
  }, []);

  const fetchPacks = async () => {
    try {
      const response = await api.get('/import/packs');
      setPacks(response.data.packs);
    } catch (error) {
      console.error('Failed to fetch packs:', error);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const validExtensions = ['.json', '.js', '.jsx', '.ts', '.tsx'];
      const fileExtension = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();
      
      if (validExtensions.includes(fileExtension)) {
        setFile(selectedFile);
        setError('');
        setResult(null);
      } else {
        setError('Invalid file type. Please upload .json, .js, .jsx, .ts, or .tsx files.');
        setFile(null);
      }
    }
  };

  const handleImport = async () => {
    if (!file) {
      setError('Please select a file to import');
      return;
    }

    setImporting(true);
    setError('');
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/import/challenges', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setResult(response.data);
      setFile(null);
      fetchPacks();
      
      // Reset file input
      document.getElementById('file-input').value = '';
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to import challenges');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Import Challenges</h1>
        <p className="text-gray-600 mt-2">
          Upload challenge metadata (JSON/TS) or full challenge implementations (TSX components)
        </p>
      </div>

      {/* Upload Section */}
      <div className="card mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Upload Challenge File</h2>
        
        <div className="mb-6">
          <label htmlFor="file-input" className="block text-sm font-medium text-gray-700 mb-2">
            Select File
          </label>
          <div className="flex items-center space-x-4">
            <input
              id="file-input"
              type="file"
              accept=".json,.js,.jsx,.ts,.tsx"
              onChange={handleFileChange}
              className="input flex-1"
            />
            <button
              onClick={handleImport}
              disabled={!file || importing}
              className="btn btn-primary flex items-center space-x-2"
            >
              <Upload className="h-4 w-4" />
              <span>{importing ? 'Importing...' : 'Import'}</span>
            </button>
          </div>
          <p className="mt-2 text-sm text-gray-500">
            Accepts: .json, .js, .jsx, .ts, .tsx
          </p>
        </div>

        {file && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center space-x-2">
            <FileText className="h-5 w-5 text-blue-600" />
            <span className="text-sm text-blue-800">Selected: {file.name}</span>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <span className="text-sm text-red-800">{error}</span>
          </div>
        )}

        {result && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span className="font-semibold text-green-800">Import Successful!</span>
            </div>
            <div className="text-sm text-green-700 space-y-1">
              <p>Pack: {result.pack.name}</p>
              <p>Challenges imported: {result.imported}</p>
              {result.skipped > 0 && <p>Skipped (duplicates): {result.skipped}</p>}
            </div>
          </div>
        )}
      </div>

      {/* Expected Format Section */}
      <div className="card mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Expected File Formats</h2>
        
        <div className="space-y-6">
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">JSON Format</h3>
            <pre className="bg-gray-50 p-4 rounded-lg overflow-x-auto text-sm">
{`[
  {
    "title": "CSS Flexbox Mastery",
    "description": "Master CSS Flexbox by completing an interactive challenge.",
    "difficulty": "beginner",
    "skills": ["CSS", "Frontend"],
    "maxScore": 100
  },
  {
    "title": "REST API Development",
    "description": "Build a RESTful API with proper error handling.",
    "difficulty": "intermediate",
    "skills": ["Node.js", "Backend"],
    "maxScore": 120
  }
]`}
            </pre>
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-2">TypeScript/JavaScript Format</h3>
            <pre className="bg-gray-50 p-4 rounded-lg overflow-x-auto text-sm">
{`export default [
  {
    title: "Build a Todo App",
    description: "Create a fully functional todo application with React.",
    difficulty: "beginner",
    skills: ["JavaScript", "React"],
    maxScore: 100
  },
  {
    title: "Database Design Challenge",
    description: "Design a normalized database schema for an e-commerce platform.",
    difficulty: "advanced",
    skills: ["SQL", "Database Design"],
    maxScore: 150
  }
];`}
            </pre>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">Field Requirements:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li><strong>title</strong> (required): Challenge title</li>
              <li><strong>description</strong> (required): Detailed description</li>
              <li><strong>difficulty</strong> (required): "beginner", "intermediate", or "advanced"</li>
              <li><strong>skills</strong> (required): Array of skill names (must exist in database)</li>
              <li><strong>maxScore</strong> (required): Maximum score (number)</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Previously Imported Packs */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Previously Imported Packs</h2>
        
        {packs.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Package className="h-12 w-12 mx-auto mb-2 text-gray-300" />
            <p>No challenge packs imported yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {packs.map((pack) => (
              <div key={pack.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{pack.name}</h3>
                    {pack.description && (
                      <p className="text-sm text-gray-600 mt-1">{pack.description}</p>
                    )}
                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                      <span>Source: {pack.sourceFileName}</span>
                      <span>•</span>
                      <span>{pack._count.challenges} challenges</span>
                      <span>•</span>
                      <span>Imported {new Date(pack.importedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <Package className="h-8 w-8 text-primary-600 flex-shrink-0 ml-4" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ImportChallenges;
