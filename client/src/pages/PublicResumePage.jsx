import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { FaDownload, FaArrowLeft } from 'react-icons/fa'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

function PublicResumePage() {
  const { username } = useParams()
  const [resume, setResume] = useState(null)
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadResume()
  }, [username])

  const loadResume = async () => {
    try {
      setIsLoading(true)
      // TODO: Implement API call to get public resume
      // const response = await resumesAPI.getPublicResume(username)
      // setResume(response.data.resume)
      // setUser(response.data.user)
      
      // Mock data for now
      setTimeout(() => {
        setResume({
          title: 'Sample Resume',
          data: {
            personalInfo: {
              firstName: 'John',
              lastName: 'Doe',
              email: 'john.doe@example.com',
              phone: '+1 (555) 123-4567'
            }
          }
        })
        setUser({
          username: username,
          email: 'john.doe@example.com'
        })
        setIsLoading(false)
      }, 1000)
    } catch (error) {
      console.error('Error loading resume:', error)
      toast.error('Failed to load resume')
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return <LoadingSpinner size="lg" className="py-12" />
  }

  if (!resume) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Resume Not Found</h1>
          <p className="text-gray-600 mb-6">This resume is not available or has been removed.</p>
          <button
            onClick={() => window.history.back()}
            className="btn btn-primary"
          >
            <FaArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                {resume.data.personalInfo.firstName} {resume.data.personalInfo.lastName}
              </h1>
              <p className="text-sm text-gray-600">Resume</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => window.print()}
                className="btn btn-outline btn-sm"
              >
                <FaDownload className="h-4 w-4 mr-2" />
                Print
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Resume Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {resume.data.personalInfo.firstName} {resume.data.personalInfo.lastName}
            </h1>
            <p className="text-lg text-gray-600 mb-4">
              {resume.data.personalInfo.email}
            </p>
            <p className="text-gray-600">
              {resume.data.personalInfo.phone}
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Professional Summary</h2>
              <p className="text-gray-700">
                This is a sample resume. The actual resume content will be displayed here when the resume builder is implemented.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Experience</h2>
              <p className="text-gray-700">
                Work experience will be displayed here.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Education</h2>
              <p className="text-gray-700">
                Educational background will be displayed here.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Skills</h2>
              <p className="text-gray-700">
                Skills and competencies will be displayed here.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PublicResumePage

