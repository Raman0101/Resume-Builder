import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FaArrowLeft, FaSave, FaEye, FaUpload } from 'react-icons/fa'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

function PortfolioEditorPage() {
  const { username } = useParams()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    // TODO: Implement save functionality
    setTimeout(() => {
      setIsSaving(false)
      toast.success('Portfolio saved successfully!')
    }, 1000)
  }

  const handlePublish = async () => {
    setIsLoading(true)
    // TODO: Implement publish functionality
    setTimeout(() => {
      setIsLoading(false)
      toast.success('Portfolio published successfully!')
    }, 2000)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 text-gray-400 hover:text-gray-600"
          >
            <FaArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {username ? 'Edit Portfolio' : 'Create Portfolio'}
            </h1>
            <p className="text-gray-600">
              Design and customize your portfolio website
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="btn btn-outline btn-sm"
          >
            {isSaving ? (
              <LoadingSpinner size="sm" className="mr-2" />
            ) : (
              <FaSave className="h-4 w-4 mr-2" />
            )}
            Save
          </button>
          
          <button
            onClick={handlePublish}
            disabled={isLoading}
            className="btn btn-primary btn-sm"
          >
            {isLoading ? (
              <LoadingSpinner size="sm" className="mr-2" />
            ) : (
              <FaUpload className="h-4 w-4 mr-2" />
            )}
            Publish
          </button>
        </div>
      </div>

      {/* Portfolio Editor Content */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Portfolio Editor Coming Soon
          </h3>
          <p className="text-gray-600 mb-6">
            We're building a powerful portfolio editor with live preview and customization options.
          </p>
          <div className="space-y-4">
            <div className="text-sm text-gray-500">
              <p>Features coming soon:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Visual portfolio editor</li>
                <li>Live preview</li>
                <li>Theme customization</li>
                <li>Section management</li>
                <li>Image upload and management</li>
                <li>SEO optimization</li>
                <li>Mobile responsive design</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PortfolioEditorPage
