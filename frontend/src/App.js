import React, { useState } from 'react';
import { FaUpload, FaRobot, FaSpinner, FaFileAlt, FaChartLine, FaLightbulb, FaCheckCircle, FaTimesCircle, FaUser, FaCalendar } from 'react-icons/fa';

function App() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError(null);
    setAnalysis(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:8080/api/resumes/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server error: ${errorText}`);
      }

      const data = await response.json();
      setAnalysis(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Parse analysis text into sections
  const parseAnalysis = (text) => {
    if (!text) return null;
    
    const sections = {
      strengths: [],
      improvements: [],
      suggestions: [],
      score: null,
      summary: ''
    };

    // Extract score
    const scoreMatch = text.match(/Overall Score.*?(\d+)\/100/);
    if (scoreMatch) {
      sections.score = parseInt(scoreMatch[1]);
    }

    // Extract strengths
    const strengthsMatch = text.match(/###?\s*1\.\s*Strengths[\s\S]*?###?\s*2\./i);
    if (strengthsMatch) {
      const strengthsText = strengthsMatch[0];
      const points = strengthsText.match(/\d+\.\s*(.*?)(?=\d+\.|$)/gs);
      if (points) {
        sections.strengths = points.map(p => p.replace(/^\d+\.\s*/, '').trim()).filter(p => p);
      }
    }

    // Extract improvements
    const improvementsMatch = text.match(/###?\s*2\.\s*Areas for Improvement[\s\S]*?###?\s*3\./i);
    if (improvementsMatch) {
      const improvementsText = improvementsMatch[0];
      const points = improvementsText.match(/\d+\.\s*(.*?)(?=\d+\.|$)/gs);
      if (points) {
        sections.improvements = points.map(p => p.replace(/^\d+\.\s*/, '').trim()).filter(p => p);
      }
    }

    // Extract suggestions
    const suggestionsMatch = text.match(/###?\s*4\.\s*Suggestions for Improvement[\s\S]*$/i);
    if (suggestionsMatch) {
      const suggestionsText = suggestionsMatch[0];
      const points = suggestionsText.match(/\d+\.\s*(.*?)(?=\d+\.|$)/gs);
      if (points) {
        sections.suggestions = points.map(p => p.replace(/^\d+\.\s*/, '').trim()).filter(p => p);
      }
    }

    // Extract summary (first paragraph)
    const summaryMatch = text.match(/^([\s\S]*?)(?=###|$)/);
    if (summaryMatch) {
      sections.summary = summaryMatch[0].trim();
    }

    return sections;
  };

  const parsedData = analysis?.analysisResult ? parseAnalysis(analysis.analysisResult) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center space-x-2">
            <FaRobot className="text-3xl text-indigo-600 animate-pulse" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              AI Resume Analyzer
            </h1>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            AI-Powered Resume Analysis
          </h2>
          <p className="text-lg text-gray-600">Upload your resume and get instant AI feedback</p>
        </div>

        {/* Upload Section */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
          <form onSubmit={handleSubmit}>
            <div className="border-4 border-dashed border-gray-300 rounded-2xl p-12 text-center hover:border-indigo-500 transition-all hover:bg-indigo-50/30">
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer block">
                <FaUpload className="text-6xl mx-auto mb-4 text-indigo-500" />
                <p className="text-xl font-semibold text-gray-700">
                  {file ? file.name : 'Drop your resume here or click to browse'}
                </p>
                <p className="text-sm text-gray-500 mt-1">Supports PDF, DOCX, TXT (Max 10MB)</p>
              </label>
            </div>

            {error && (
              <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-xl">
                ❌ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={!file || loading}
              className={`w-full mt-6 py-4 rounded-xl font-semibold text-white transition-all ${
                !file || loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:shadow-lg hover:shadow-indigo-500/30'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <FaSpinner className="animate-spin mr-2" />
                  Analyzing...
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <FaRobot className="mr-2" />
                  Analyze Resume with AI
                </span>
              )}
            </button>
          </form>
        </div>

        {/* Results */}
        {analysis && parsedData && (
          <div className="mt-8 space-y-6">
            {/* Score Card */}
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">Analysis Results</h3>
                  <p className="text-gray-500 text-sm">{analysis.fileName}</p>
                </div>
                {parsedData.score && (
                  <div className="text-center">
                    <div className={`text-5xl font-bold ${
                      parsedData.score >= 80 ? 'text-green-500' :
                      parsedData.score >= 60 ? 'text-yellow-500' :
                      parsedData.score >= 40 ? 'text-orange-500' : 'text-red-500'
                    }`}>
                      {parsedData.score}/100
                    </div>
                    <p className="text-sm text-gray-500">Overall Score</p>
                  </div>
                )}
              </div>
            </div>

            {/* Strengths */}
            {parsedData.strengths.length > 0 && (
              <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
                <h4 className="text-xl font-bold text-green-600 mb-4 flex items-center">
                  <FaCheckCircle className="mr-2" />
                  Strengths
                </h4>
                <ul className="space-y-2">
                  {parsedData.strengths.map((item, i) => (
                    <li key={i} className="flex items-start p-3 bg-green-50 rounded-xl border border-green-100">
                      <span className="text-green-500 mr-3 mt-1">✓</span>
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Areas for Improvement */}
            {parsedData.improvements.length > 0 && (
              <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
                <h4 className="text-xl font-bold text-orange-600 mb-4 flex items-center">
                  <FaTimesCircle className="mr-2" />
                  Areas for Improvement
                </h4>
                <ul className="space-y-2">
                  {parsedData.improvements.map((item, i) => (
                    <li key={i} className="flex items-start p-3 bg-orange-50 rounded-xl border border-orange-100">
                      <span className="text-orange-500 mr-3 mt-1">•</span>
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Suggestions */}
            {parsedData.suggestions.length > 0 && (
              <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
                <h4 className="text-xl font-bold text-indigo-600 mb-4 flex items-center">
                  <FaLightbulb className="mr-2" />
                  Suggestions for Improvement
                </h4>
                <ul className="space-y-3">
                  {parsedData.suggestions.map((item, i) => (
                    <li key={i} className="flex items-start p-3 bg-indigo-50 rounded-xl border border-indigo-100">
                      <span className="text-indigo-500 mr-3 mt-1 font-bold">{i + 1}.</span>
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* View Raw Data */}
            <details className="bg-white rounded-2xl shadow-xl p-6 border border-gray-200">
              <summary className="cursor-pointer text-gray-500 hover:text-gray-700 font-medium">
                📄 View Raw Analysis Data
              </summary>
              <pre className="mt-4 bg-gray-50 p-4 rounded-xl text-xs overflow-auto max-h-96 text-gray-600 whitespace-pre-wrap">
                {analysis.analysisResult}
              </pre>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;