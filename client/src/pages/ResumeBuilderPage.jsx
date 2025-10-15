import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FaArrowLeft, FaSave, FaDownload, FaEye, FaCheck, FaFileAlt, FaPlus, FaTrash, FaEdit, FaCode } from 'react-icons/fa'
import LoadingSpinner from '../components/LoadingSpinner'
import LaTeXEditor from '../components/LaTeXEditor'
import FileExplorer from '../components/FileExplorer'
import toast from 'react-hot-toast'
import { templatesAPI } from '../api/templates'
import { resumesAPI } from '../api/resumes'

function ResumeBuilderPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [templates, setTemplates] = useState([])
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [loadingTemplates, setLoadingTemplates] = useState(true)
  const [showPreview, setShowPreview] = useState(false)
  const [resume, setResume] = useState(null)
  const [loadingResume, setLoadingResume] = useState(false)
  const [activeSection, setActiveSection] = useState('personal')
  const [isEditing, setIsEditing] = useState(false)
  const [editorMode, setEditorMode] = useState('form') // 'form' or 'latex'

  useEffect(() => {
    loadTemplates()
  }, [])

  useEffect(() => {
    if (id && templates.length > 0) {
      loadResume()
    }
  }, [id, templates])

  const loadTemplates = async () => {
    try {
      setLoadingTemplates(true)
      const response = await templatesAPI.getTemplates()
      console.log('Templates loaded:', response.data.templates)
      setTemplates(response.data.templates)
      if (response.data.templates.length > 0) {
        setSelectedTemplate(response.data.templates[0])
        console.log('Selected template:', response.data.templates[0])
      }
    } catch (error) {
      console.error('Error loading templates:', error)
      toast.error('Failed to load templates')
    } finally {
      setLoadingTemplates(false)
    }
  }

  const loadResume = async () => {
    try {
      setLoadingResume(true)
      console.log('Loading resume with ID:', id)
      const response = await resumesAPI.getResume(id)
      console.log('Resume loaded:', response.data.resume)
      setResume(response.data.resume)
      setIsEditing(true)
      
      // Find the template for this resume
      const template = templates.find(t => (t._id || t.id) === response.data.resume.templateId)
      console.log('Found template:', template)
      if (template) {
        setSelectedTemplate(template)
      }
    } catch (error) {
      console.error('Error loading resume:', error)
      toast.error('Failed to load resume')
      navigate('/dashboard')
    } finally {
      setLoadingResume(false)
    }
  }

  const handleSave = async () => {
    if (!resume) return
    
    try {
      setIsSaving(true)
      console.log('Saving resume:', resume)
      console.log('Resume ID:', resume.id || resume._id)
      
      const resumeId = resume.id || resume._id
      if (!resumeId) {
        throw new Error('Resume ID not found')
      }
      
      await resumesAPI.updateResume(resumeId, {
        title: resume.title,
        data: resume.data
      })
      toast.success('Resume saved successfully!')
    } catch (error) {
      console.error('Error saving resume:', error)
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      })
      
      const errorMessage = error.response?.data?.message || error.message || 'Failed to save resume'
      toast.error(`Failed to save resume: ${errorMessage}`)
    } finally {
      setIsSaving(false)
    }
  }

  const handleGeneratePDF = async () => {
    if (!resume) return
    
    try {
    setIsLoading(true)
      const response = await resumesAPI.generatePDF(resume.id)
      toast.success('PDF generated successfully!')
      
      // Open PDF in new tab
      if (response.data.pdfUrl) {
        window.open(response.data.pdfUrl, '_blank')
      }
    } catch (error) {
      console.error('Error generating PDF:', error)
      toast.error('Failed to generate PDF')
    } finally {
      setIsLoading(false)
    }
  }

  const handleUseTemplate = async () => {
    if (!selectedTemplate) {
      toast.error('Please select a template first')
      return
    }

    if (!selectedTemplate.id && !selectedTemplate._id) {
      toast.error('Invalid template selected')
      console.error('Template missing ID:', selectedTemplate)
      return
    }

    try {
      setIsLoading(true)
      console.log('Creating resume with template:', selectedTemplate)
      console.log('Template ID:', selectedTemplate._id || selectedTemplate.id)
      console.log('Template name:', selectedTemplate.name)
      
      // Create a new resume with the selected template
      const resumeData = {
        title: `My ${selectedTemplate.displayName}`,
        templateId: selectedTemplate._id || selectedTemplate.id,
        templateName: selectedTemplate.name,
        data: {
          personalInfo: {
            firstName: null,
            lastName: null,
            email: null,
            phone: null,
            address: {
              street: null,
              city: null,
              state: null,
              zipCode: null,
              country: null
            },
            website: null,
            linkedin: null,
            github: null
          },
          summary: null,
          workExperience: [],
          education: [],
          skills: [],
          projects: [],
          certifications: [],
          languages: [],
          additionalInfo: {
            interests: [],
            volunteerWork: [],
            publications: []
          }
        }
      }

      console.log('Resume data to send:', resumeData)
      const response = await resumesAPI.createResume(resumeData)
      console.log('Resume creation response:', response)
      
      // Track template usage
      try {
        await templatesAPI.trackGeneration(selectedTemplate._id || selectedTemplate.id)
      } catch (trackError) {
        console.warn('Failed to track template usage:', trackError)
        // Don't fail the whole operation for tracking
      }
      
      toast.success('Resume created successfully!')
      
      // Navigate to the resume editor
      navigate(`/builder/${response.data.resume.id}`)
      
    } catch (error) {
      console.error('Error creating resume:', error)
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      })
      
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create resume'
      toast.error(`Failed to create resume: ${errorMessage}`)
    } finally {
      setIsLoading(false)
    }
  }

  const handlePreviewTemplate = () => {
    if (!selectedTemplate) {
      toast.error('Please select a template first')
      return
    }
    
    setShowPreview(true)
  }

  // Show loading state
  if (loadingResume || loadingTemplates) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="text-center">
          <LoadingSpinner size="lg" className="mb-4" />
          <p className="text-gray-600">
            {loadingTemplates ? 'Loading templates...' : 'Loading resume...'}
          </p>
        </div>
      </div>
    )
  }

  // Debug information (remove in production)
  if (process.env.NODE_ENV === 'development') {
    console.log('Current state:', {
      id,
      isEditing,
      resume: resume ? { id: resume.id, title: resume.title } : null,
      templates: templates.length,
      loadingTemplates,
      loadingResume
    })
  }

  // Show template selection if not editing
  if (!isEditing) {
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
              <h1 className="text-2xl font-bold text-gray-900">Create Resume</h1>
              <p className="text-gray-600">
                Choose a template and build your professional resume
              </p>
            </div>
          </div>
        </div>

      {/* Template Selection */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Choose a Template
          </h3>
          <p className="text-gray-600">
            Select a professional template for your resume
          </p>
        </div>

        {loadingTemplates ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <div
                key={template.id}
                className={`relative border-2 rounded-lg p-4 cursor-pointer transition-all ${
                  selectedTemplate?.id === template.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => {
                  console.log('Selecting template:', template)
                  setSelectedTemplate(template)
                }}
              >
                {selectedTemplate?.id === template.id && (
                  <div className="absolute top-2 right-2">
                    <FaCheck className="h-5 w-5 text-blue-500" />
                  </div>
                )}
                
                <div className="aspect-[3/4] bg-gray-100 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                  {template.thumbnailImage && template.thumbnailImage.includes('placeholder.com') ? (
                    <div className="w-full h-full flex items-center justify-center" style={{
                      background: `linear-gradient(135deg, ${template.config?.colors?.primary || '#3B82F6'} 0%, ${template.config?.colors?.secondary || '#1E40AF'} 100%)`,
                      color: 'white'
                    }}>
                      <div className="text-center p-4">
                        <FaFileAlt className="h-16 w-16 mx-auto mb-3 opacity-80" />
                        <h4 className="text-lg font-semibold mb-1">{template.displayName}</h4>
                        <p className="text-sm opacity-90">{template.category}</p>
                      </div>
                    </div>
                  ) : template.thumbnailImage ? (
                    <img
                      src={template.thumbnailImage}
                      alt={template.displayName}
                      className="w-full h-full object-cover rounded-lg"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className="w-full h-full flex items-center justify-center" style={{ display: template.thumbnailImage && !template.thumbnailImage.includes('placeholder.com') ? 'none' : 'flex' }}>
                    <div className="w-full h-full flex items-center justify-center" style={{
                      background: `linear-gradient(135deg, ${template.config?.colors?.primary || '#3B82F6'} 0%, ${template.config?.colors?.secondary || '#1E40AF'} 100%)`,
                      color: 'white'
                    }}>
                      <div className="text-center p-4">
                        <FaFileAlt className="h-16 w-16 mx-auto mb-3 opacity-80" />
                        <h4 className="text-lg font-semibold mb-1">{template.displayName}</h4>
                        <p className="text-sm opacity-90">{template.category}</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-1">
                    {template.displayName}
                  </h4>
                  <p className="text-sm text-gray-600 mb-2">
                    {template.description}
                  </p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span className="capitalize">{template.category}</span>
                    <span>{template.stats.downloadCount} downloads</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedTemplate && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-gray-900">
                  Selected: {selectedTemplate.displayName}
                </h4>
                <p className="text-sm text-gray-600">
                  {selectedTemplate.description}
                </p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={handlePreviewTemplate}
                  className="btn btn-outline btn-sm"
                >
                  <FaEye className="h-4 w-4 mr-2" />
                  Preview
                </button>
                <button
                  onClick={handleUseTemplate}
                  disabled={isLoading}
                  className="btn btn-primary btn-sm"
                >
                  {isLoading ? (
                    <LoadingSpinner size="sm" className="mr-2" />
                  ) : null}
                  Use Template
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Template Preview Modal */}
      {showPreview && selectedTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-gray-900">
                  {selectedTemplate.displayName} Preview
                </h3>
                <button
                  onClick={() => setShowPreview(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FaArrowLeft className="h-5 w-5" />
                </button>
              </div>
              
          <div className="space-y-4">
                <div className="aspect-[3/4] bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                  <div className="w-full h-full flex items-center justify-center" style={{
                    background: `linear-gradient(135deg, ${selectedTemplate.config?.colors?.primary || '#3B82F6'} 0%, ${selectedTemplate.config?.colors?.secondary || '#1E40AF'} 100%)`,
                    color: 'white'
                  }}>
                    <div className="text-center p-8">
                      <FaFileAlt className="h-24 w-24 mx-auto mb-4 opacity-80" />
                      <h4 className="text-2xl font-bold mb-2">{selectedTemplate.displayName}</h4>
                      <p className="text-lg opacity-90 mb-4">{selectedTemplate.category}</p>
                      <p className="text-sm opacity-75">Template Preview</p>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Category:</span>
                    <span className="ml-2 capitalize">{selectedTemplate.category}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Downloads:</span>
                    <span className="ml-2">{selectedTemplate.stats.downloadCount}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Page Size:</span>
                    <span className="ml-2">{selectedTemplate.config?.pageSize || 'A4'}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Orientation:</span>
                    <span className="ml-2 capitalize">{selectedTemplate.config?.orientation || 'Portrait'}</span>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Description:</h4>
                  <p className="text-gray-600">{selectedTemplate.description}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Features:</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center">
                      <span className={`w-2 h-2 rounded-full mr-2 ${selectedTemplate.features?.supportsPhoto ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                      Photo Support
                    </div>
                    <div className="flex items-center">
                      <span className={`w-2 h-2 rounded-full mr-2 ${selectedTemplate.features?.supportsCustomSections ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                      Custom Sections
                    </div>
                    <div className="flex items-center">
                      <span className={`w-2 h-2 rounded-full mr-2 ${selectedTemplate.features?.supportsColorCustomization ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                      Color Customization
                    </div>
                    <div className="flex items-center">
                      <span className={`w-2 h-2 rounded-full mr-2 ${selectedTemplate.features?.supportsFontCustomization ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                      Font Customization
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3 pt-4 border-t">
                  <button
                    onClick={() => setShowPreview(false)}
                    className="btn btn-outline"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      setShowPreview(false)
                      handleUseTemplate()
                    }}
                    className="btn btn-primary"
                  >
                    Use This Template
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
  }

  // Show resume editor if editing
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
              {resume?.title || 'Edit Resume'}
            </h1>
            <p className="text-gray-600">
              Edit your resume information and generate PDF
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setEditorMode('form')}
              className={`px-3 py-1 text-sm rounded-md ${
                editorMode === 'form'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FaEdit className="h-4 w-4 mr-1 inline" />
              Form Editor
            </button>
            <button
              onClick={() => setEditorMode('latex')}
              className={`px-3 py-1 text-sm rounded-md ${
                editorMode === 'latex'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FaCode className="h-4 w-4 mr-1 inline" />
              LaTeX Editor
            </button>
          </div>
          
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
            onClick={handleGeneratePDF}
            disabled={isLoading}
            className="btn btn-primary btn-sm"
          >
            {isLoading ? (
              <LoadingSpinner size="sm" className="mr-2" />
            ) : (
              <FaDownload className="h-4 w-4 mr-2" />
            )}
            Generate PDF
          </button>
        </div>
      </div>

      {editorMode === 'latex' ? (
        <div className="flex h-screen">
          {/* File Explorer */}
          <FileExplorer
            templates={templates}
            selectedTemplate={selectedTemplate}
            onTemplateSelect={setSelectedTemplate}
          />
          
          {/* LaTeX Editor */}
          <div className="flex-1">
            <LaTeXEditor
              resume={resume}
              onSave={handleSave}
              onGeneratePDF={handleGeneratePDF}
              templates={templates}
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="font-medium text-gray-900 mb-4">Sections</h3>
              <nav className="space-y-2">
                {[
                  { id: 'personal', label: 'Personal Info', icon: FaFileAlt },
                  { id: 'summary', label: 'Summary', icon: FaEdit },
                  { id: 'experience', label: 'Experience', icon: FaEdit },
                  { id: 'education', label: 'Education', icon: FaEdit },
                  { id: 'skills', label: 'Skills', icon: FaEdit },
                  { id: 'projects', label: 'Projects', icon: FaEdit },
                  { id: 'certifications', label: 'Certifications', icon: FaEdit },
                  { id: 'languages', label: 'Languages', icon: FaEdit }
                ].map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center px-3 py-2 text-sm rounded-md ${
                      activeSection === section.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <section.icon className="h-4 w-4 mr-3" />
                    {section.label}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
      <div className="bg-white rounded-lg shadow p-6">
              {renderSectionContent()}
            </div>
          </div>
        </div>
      )}
    </div>
  )

  // Helper function to render section content
  function renderSectionContent() {
    if (!resume) return null

    switch (activeSection) {
      case 'personal':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                <input
                  type="text"
                  value={resume.data.personalInfo?.firstName || ''}
                  onChange={(e) => setResume({
                    ...resume,
                    data: {
                      ...resume.data,
                      personalInfo: {
                        ...resume.data.personalInfo,
                        firstName: e.target.value
                      }
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                <input
                  type="text"
                  value={resume.data.personalInfo?.lastName || ''}
                  onChange={(e) => setResume({
                    ...resume,
                    data: {
                      ...resume.data,
                      personalInfo: {
                        ...resume.data.personalInfo,
                        lastName: e.target.value
                      }
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={resume.data.personalInfo?.email || ''}
                  onChange={(e) => setResume({
                    ...resume,
                    data: {
                      ...resume.data,
                      personalInfo: {
                        ...resume.data.personalInfo,
                        email: e.target.value
                      }
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={resume.data.personalInfo?.phone || ''}
                  onChange={(e) => setResume({
                    ...resume,
                    data: {
                      ...resume.data,
                      personalInfo: {
                        ...resume.data.personalInfo,
                        phone: e.target.value
                      }
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
                <input
                  type="url"
                  value={resume.data.personalInfo?.website || ''}
                  onChange={(e) => setResume({
                    ...resume,
                    data: {
                      ...resume.data,
                      personalInfo: {
                        ...resume.data.personalInfo,
                        website: e.target.value
                      }
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn</label>
                <input
                  type="url"
                  value={resume.data.personalInfo?.linkedin || ''}
                  onChange={(e) => setResume({
                    ...resume,
                    data: {
                      ...resume.data,
                      personalInfo: {
                        ...resume.data.personalInfo,
                        linkedin: e.target.value
                      }
                    }
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        )

      case 'summary':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">Professional Summary</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Summary</label>
              <textarea
                value={resume.data.summary || ''}
                onChange={(e) => setResume({
                  ...resume,
                  data: {
                    ...resume.data,
                    summary: e.target.value
                  }
                })}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Write a brief summary of your professional background and key achievements..."
              />
            </div>
          </div>
        )

      case 'experience':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Work Experience</h3>
              <button
                onClick={() => setResume({
                  ...resume,
                  data: {
                    ...resume.data,
                    workExperience: [
                      ...(resume.data.workExperience || []),
                      {
                        company: '',
                        position: '',
                        location: '',
                        startDate: '',
                        endDate: '',
                        current: false,
                        description: '',
                        achievements: []
                      }
                    ]
                  }
                })}
                className="btn btn-outline btn-sm"
              >
                <FaPlus className="h-4 w-4 mr-1" />
                Add Experience
              </button>
            </div>
            
            {(resume.data.workExperience || []).map((exp, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Position</label>
                    <input
                      type="text"
                      value={exp.position || ''}
                      onChange={(e) => {
                        const newExp = [...(resume.data.workExperience || [])]
                        newExp[index] = { ...newExp[index], position: e.target.value }
                        setResume({
                          ...resume,
                          data: { ...resume.data, workExperience: newExp }
                        })
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Software Engineer"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                    <input
                      type="text"
                      value={exp.company || ''}
                      onChange={(e) => {
                        const newExp = [...(resume.data.workExperience || [])]
                        newExp[index] = { ...newExp[index], company: e.target.value }
                        setResume({
                          ...resume,
                          data: { ...resume.data, workExperience: newExp }
                        })
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Google Inc."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                    <input
                      type="text"
                      value={exp.location || ''}
                      onChange={(e) => {
                        const newExp = [...(resume.data.workExperience || [])]
                        newExp[index] = { ...newExp[index], location: e.target.value }
                        setResume({
                          ...resume,
                          data: { ...resume.data, workExperience: newExp }
                        })
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., San Francisco, CA"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={exp.startDate || ''}
                        onChange={(e) => {
                          const newExp = [...(resume.data.workExperience || [])]
                          newExp[index] = { ...newExp[index], startDate: e.target.value }
                          setResume({
                            ...resume,
                            data: { ...resume.data, workExperience: newExp }
                          })
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Start Date"
                      />
                      <input
                        type="text"
                        value={exp.endDate || ''}
                        onChange={(e) => {
                          const newExp = [...(resume.data.workExperience || [])]
                          newExp[index] = { ...newExp[index], endDate: e.target.value }
                          setResume({
                            ...resume,
                            data: { ...resume.data, workExperience: newExp }
                          })
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="End Date"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={exp.description || ''}
                    onChange={(e) => {
                      const newExp = [...(resume.data.workExperience || [])]
                      newExp[index] = { ...newExp[index], description: e.target.value }
                      setResume({
                        ...resume,
                        data: { ...resume.data, workExperience: newExp }
                      })
                    }}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Describe your role and responsibilities..."
                  />
                </div>
                
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      const newExp = (resume.data.workExperience || []).filter((_, i) => i !== index)
                      setResume({
                        ...resume,
                        data: { ...resume.data, workExperience: newExp }
                      })
                    }}
                    className="text-red-600 hover:text-red-800"
                  >
                    <FaTrash className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )

      case 'education':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Education</h3>
              <button
                onClick={() => setResume({
                  ...resume,
                  data: {
                    ...resume.data,
                    education: [
                      ...(resume.data.education || []),
                      {
                        institution: '',
                        degree: '',
                        field: '',
                        location: '',
                        startDate: '',
                        endDate: '',
                        gpa: '',
                        description: ''
                      }
                    ]
                  }
                })}
                className="btn btn-outline btn-sm"
              >
                <FaPlus className="h-4 w-4 mr-1" />
                Add Education
              </button>
            </div>
            
            {(resume.data.education || []).map((edu, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Degree</label>
                    <input
                      type="text"
                      value={edu.degree || ''}
                      onChange={(e) => {
                        const newEdu = [...(resume.data.education || [])]
                        newEdu[index] = { ...newEdu[index], degree: e.target.value }
                        setResume({
                          ...resume,
                          data: { ...resume.data, education: newEdu }
                        })
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Bachelor of Science"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Institution</label>
                    <input
                      type="text"
                      value={edu.institution || ''}
                      onChange={(e) => {
                        const newEdu = [...(resume.data.education || [])]
                        newEdu[index] = { ...newEdu[index], institution: e.target.value }
                        setResume({
                          ...resume,
                          data: { ...resume.data, education: newEdu }
                        })
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., University of California"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Field of Study</label>
                    <input
                      type="text"
                      value={edu.field || ''}
                      onChange={(e) => {
                        const newEdu = [...(resume.data.education || [])]
                        newEdu[index] = { ...newEdu[index], field: e.target.value }
                        setResume({
                          ...resume,
                          data: { ...resume.data, education: newEdu }
                        })
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Computer Science"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">GPA</label>
                    <input
                      type="text"
                      value={edu.gpa || ''}
                      onChange={(e) => {
                        const newEdu = [...(resume.data.education || [])]
                        newEdu[index] = { ...newEdu[index], gpa: e.target.value }
                        setResume({
                          ...resume,
                          data: { ...resume.data, education: newEdu }
                        })
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., 3.8"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      const newEdu = (resume.data.education || []).filter((_, i) => i !== index)
                      setResume({
                        ...resume,
                        data: { ...resume.data, education: newEdu }
                      })
                    }}
                    className="text-red-600 hover:text-red-800"
                  >
                    <FaTrash className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )

      case 'skills':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Skills</h3>
              <button
                onClick={() => setResume({
                  ...resume,
                  data: {
                    ...resume.data,
                    skills: [
                      ...(resume.data.skills || []),
                      {
                        category: '',
                        items: []
                      }
                    ]
                  }
                })}
                className="btn btn-outline btn-sm"
              >
                <FaPlus className="h-4 w-4 mr-1" />
                Add Skill Category
              </button>
            </div>
            
            {(resume.data.skills || []).map((skill, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={skill.category || ''}
                    onChange={(e) => {
                      const newSkills = [...(resume.data.skills || [])]
                      newSkills[index] = { ...newSkills[index], category: e.target.value }
                      setResume({
                        ...resume,
                        data: { ...resume.data, skills: newSkills }
                      })
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Programming Languages"
                  />
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Skills (comma-separated)</label>
                  <input
                    type="text"
                    value={(skill.items || []).join(', ')}
                    onChange={(e) => {
                      const newSkills = [...(resume.data.skills || [])]
                      newSkills[index] = { 
                        ...newSkills[index], 
                        items: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                      }
                      setResume({
                        ...resume,
                        data: { ...resume.data, skills: newSkills }
                      })
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., JavaScript, Python, React"
                  />
                </div>
                
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      const newSkills = (resume.data.skills || []).filter((_, i) => i !== index)
                      setResume({
                        ...resume,
                        data: { ...resume.data, skills: newSkills }
                      })
                    }}
                    className="text-red-600 hover:text-red-800"
                  >
                    <FaTrash className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )

      default:
        return (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {activeSection.charAt(0).toUpperCase() + activeSection.slice(1)} Section
            </h3>
            <p className="text-gray-600">
              This section is coming soon. You can still generate PDFs with the current data.
            </p>
          </div>
        )
    }
  }
}

export default ResumeBuilderPage

