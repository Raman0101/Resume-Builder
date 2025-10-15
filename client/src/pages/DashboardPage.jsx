import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { resumesAPI } from '../api/resumes'
import { portfolioAPI } from '../api/portfolio'
import { templatesAPI } from '../api/templates'
import { FaPlus, FaFileAlt, FaUser, FaDownload, FaEdit, FaTrash, FaEye } from 'react-icons/fa'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

function DashboardPage() {
  const { user } = useAuth()
  const [resumes, setResumes] = useState([])
  const [portfolio, setPortfolio] = useState(null)
  const [templates, setTemplates] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setIsLoading(true)
      const [resumesResponse, portfolioResponse, templatesResponse] = await Promise.all([
        resumesAPI.getResumes(),
        portfolioAPI.getPortfolio().catch(() => ({ data: null })),
        templatesAPI.getTemplates().catch(() => ({ data: { templates: [] } }))
      ])
      
      setResumes(resumesResponse.data.resumes)
      setPortfolio(portfolioResponse.data?.portfolio)
      setTemplates(templatesResponse.data.templates)
    } catch (error) {
      console.error('Error loading data:', error)
      toast.error('Failed to load data')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteResume = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) {
      return
    }

    try {
      await resumesAPI.deleteResume(id)
      setResumes(resumes.filter(resume => resume.id !== id))
      toast.success('Resume deleted successfully')
    } catch (error) {
      console.error('Error deleting resume:', error)
      toast.error('Failed to delete resume')
    }
  }

  const handleGeneratePDF = async (id) => {
    try {
      const response = await resumesAPI.generatePDF(id)
      toast.success('PDF generated successfully')
      // Refresh the resume data to get updated PDF URL
      loadData()
    } catch (error) {
      console.error('Error generating PDF:', error)
      toast.error('Failed to generate PDF')
    }
  }

  if (isLoading) {
    return <LoadingSpinner size="lg" className="py-12" />
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome back, {user?.username}!
        </h1>
        <p className="text-gray-600">
          Manage your resumes and portfolio from your dashboard.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/builder"
          className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow group"
        >
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center group-hover:bg-primary-200 transition-colors">
                <FaPlus className="h-6 w-6 text-primary-600" />
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Create Resume</h3>
              <p className="text-sm text-gray-500">Build a new professional resume</p>
            </div>
          </div>
        </Link>

        <Link
          to="/portfolio"
          className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow group"
        >
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-200 transition-colors">
                <FaUser className="h-6 w-6 text-green-600" />
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Edit Portfolio</h3>
              <p className="text-sm text-gray-500">Manage your portfolio website</p>
            </div>
          </div>
        </Link>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <FaFileAlt className="h-6 w-6 text-blue-600" />
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Templates</h3>
              <p className="text-sm text-gray-500">{templates.length} template(s) available</p>
            </div>
          </div>
        </div>
      </div>

      {/* Resumes Section */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">Your Resumes</h2>
            <Link
              to="/builder"
              className="btn btn-primary btn-sm"
            >
              <FaPlus className="h-4 w-4 mr-2" />
              New Resume
            </Link>
          </div>
        </div>
        
        <div className="p-6">
          {resumes.length === 0 ? (
            <div className="text-center py-12">
              <FaFileAlt className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No resumes</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by creating a new resume.</p>
              <div className="mt-6">
                <Link
                  to="/builder"
                  className="btn btn-primary"
                >
                  <FaPlus className="h-4 w-4 mr-2" />
                  Create Resume
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resumes.map((resume) => (
                <div key={resume.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900 mb-1">
                        {resume.title}
                      </h3>
                      <p className="text-sm text-gray-500 mb-2">
                        {resume.data?.personalInfo?.fullName || 'Untitled Resume'}
                      </p>
                      <p className="text-xs text-gray-400">
                        Created {new Date(resume.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleGeneratePDF(resume.id)}
                        className="p-2 text-gray-400 hover:text-primary-600"
                        title="Generate PDF"
                      >
                        <FaDownload className="h-4 w-4" />
                      </button>
                      <Link
                        to={`/builder/${resume.id}`}
                        className="p-2 text-gray-400 hover:text-primary-600"
                        title="Edit Resume"
                      >
                        <FaEdit className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => handleDeleteResume(resume.id)}
                        className="p-2 text-gray-400 hover:text-red-600"
                        title="Delete Resume"
                      >
                        <FaTrash className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  
                  {resume.pdfUrl && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <a
                        href={resume.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-sm text-primary-600 hover:text-primary-700"
                      >
                        <FaEye className="h-4 w-4 mr-1" />
                        View PDF
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Portfolio Section */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">Your Portfolio</h2>
            <Link
              to="/portfolio"
              className="btn btn-primary btn-sm"
            >
              <FaUser className="h-4 w-4 mr-2" />
              {portfolio ? 'Edit Portfolio' : 'Create Portfolio'}
            </Link>
          </div>
        </div>
        
        <div className="p-6">
          {!portfolio ? (
            <div className="text-center py-12">
              <FaUser className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No portfolio</h3>
              <p className="mt-1 text-sm text-gray-500">Create your portfolio website to showcase your work.</p>
              <div className="mt-6">
                <Link
                  to="/portfolio"
                  className="btn btn-primary"
                >
                  <FaPlus className="h-4 w-4 mr-2" />
                  Create Portfolio
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  {portfolio.title}
                </h3>
                <p className="text-sm text-gray-500">
                  {portfolio.isPublished ? 'Published' : 'Draft'}
                </p>
                {portfolio.publishedUrl && (
                  <a
                    href={portfolio.publishedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary-600 hover:text-primary-700"
                  >
                    View Portfolio →
                  </a>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <Link
                  to="/portfolio"
                  className="btn btn-outline btn-sm"
                >
                  <FaEdit className="h-4 w-4 mr-1" />
                  Edit
                </Link>
                {portfolio.publishedUrl && (
                  <a
                    href={portfolio.publishedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    <FaEye className="h-4 w-4 mr-1" />
                    View
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DashboardPage

