import { useState, useEffect, useRef } from 'react'
import { Editor } from '@monaco-editor/react'
import { FaPlay, FaSave, FaDownload, FaFileAlt, FaEye, FaCode } from 'react-icons/fa'
import LoadingSpinner from './LoadingSpinner'
import toast from 'react-hot-toast'

function LaTeXEditor({ resume, onSave, onGeneratePDF, templates = [] }) {
  const [activeTab, setActiveTab] = useState('code') // 'code' or 'preview'
  const [latexContent, setLatexContent] = useState('')
  const [isCompiling, setIsCompiling] = useState(false)
  const [previewUrl, setPreviewUrl] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const editorRef = useRef(null)

  useEffect(() => {
    if (resume && templates.length > 0) {
      // Find the template for this resume
      const template = templates.find(t => t.id === resume.templateId)
      if (template) {
        setSelectedTemplate(template)
        loadTemplateContent(template)
      }
    }
  }, [resume, templates])

  const loadTemplateContent = async (template) => {
    try {
      // Load the LaTeX template content
      const response = await fetch(`/api/templates/${template.id}/content`)
      if (response.ok) {
        const content = await response.text()
        setLatexContent(content)
      } else {
        // Fallback to a basic template
        setLatexContent(generateBasicTemplate(resume))
      }
    } catch (error) {
      console.error('Error loading template:', error)
      setLatexContent(generateBasicTemplate(resume))
    }
  }

  const generateBasicTemplate = (resumeData) => {
    if (!resumeData) return ''
    
    return `\\documentclass[11pt,a4paper]{article}
\\usepackage[utf8]{inputenc}
\\usepackage[margin=0.75in]{geometry}
\\usepackage{titlesec}
\\usepackage{enumitem}
\\usepackage{hyperref}
\\usepackage{xcolor}

% Define colors
\\definecolor{primary}{HTML}{2C3E50}
\\definecolor{secondary}{HTML}{34495E}

% Configure hyperlinks
\\hypersetup{
    colorlinks=true,
    linkcolor=primary,
    urlcolor=primary,
    citecolor=primary
}

% Configure section formatting
\\titleformat{\\section}{\\large\\bfseries\\color{primary}}{}{0em}{}[\\titlerule]
\\titleformat{\\subsection}{\\normalsize\\bfseries\\color{primary}}{}{0em}{}

% Remove page numbers
\\pagestyle{empty}

% Configure itemize
\\setlist[itemize]{leftmargin=*,nosep}

\\begin{document}

% Header
\\begin{center}
    {\\Huge\\bfseries\\color{primary} ${resumeData.data?.personalInfo?.firstName || ''} ${resumeData.data?.personalInfo?.lastName || ''}}
    
    \\vspace{0.5em}
    
    ${resumeData.data?.personalInfo?.email ? `\\href{mailto:${resumeData.data.personalInfo.email}}{${resumeData.data.personalInfo.email}}` : ''}
    ${resumeData.data?.personalInfo?.phone ? `\\quad ${resumeData.data.personalInfo.phone}` : ''}
    ${resumeData.data?.personalInfo?.address ? `\\quad ${resumeData.data.personalInfo.address}` : ''}
    
    ${resumeData.data?.personalInfo?.website ? `\\href{http://${resumeData.data.personalInfo.website}}{${resumeData.data.personalInfo.website}}` : ''}
    ${resumeData.data?.personalInfo?.linkedin ? `\\quad \\href{https://linkedin.com/in/${resumeData.data.personalInfo.linkedin}}{${resumeData.data.personalInfo.linkedin}}` : ''}
    ${resumeData.data?.personalInfo?.github ? `\\quad \\href{https://github.com/${resumeData.data.personalInfo.github}}{${resumeData.data.personalInfo.github}}` : ''}
\\end{center}

\\vspace{1em}

% Professional Summary
${resumeData.data?.summary ? `\\section{Professional Summary}
${resumeData.data.summary}` : ''}

% Work Experience
${resumeData.data?.workExperience?.length > 0 ? `\\section{Professional Experience}
${resumeData.data.workExperience.map(work => `\\subsection{${work.position} - ${work.company}}
${work.location ? `\\textit{${work.location}}` : ''}
${work.startDate ? work.startDate : ''}${work.endDate ? ` - ${work.endDate}` : ''}

${work.description ? work.description : ''}

${work.achievements?.length > 0 ? `\\begin{itemize}
${work.achievements.map(achievement => `\\item ${achievement}`).join('\n')}
\\end{itemize}` : ''}

\\vspace{0.5em}`).join('\n')}` : ''}

% Education
${resumeData.data?.education?.length > 0 ? `\\section{Education}
${resumeData.data.education.map(edu => `\\subsection{${edu.degree} - ${edu.institution}}
${edu.field ? `\\textit{${edu.field}}` : ''}
${edu.location ? edu.location : ''}
${edu.startDate ? edu.startDate : ''}${edu.endDate ? ` - ${edu.endDate}` : ''}

${edu.gpa ? `GPA: ${edu.gpa}` : ''}

${edu.description ? edu.description : ''}

\\vspace{0.5em}`).join('\n')}` : ''}

% Skills
${resumeData.data?.skills?.length > 0 ? `\\section{Technical Skills}
${resumeData.data.skills.map(skill => `\\textbf{${skill.category}}: ${skill.items?.join(', ') || ''}

`).join('')}` : ''}

% Projects
${resumeData.data?.projects?.length > 0 ? `\\section{Projects}
${resumeData.data.projects.map(project => `\\subsection{${project.name}}
${project.description ? project.description : ''}

${project.technologies?.length > 0 ? `\\textbf{Technologies}: ${project.technologies.join(', ')}` : ''}

${project.url ? `\\textbf{Link}: \\href{http://${project.url}}{${project.url}}` : ''}

${project.github ? `\\textbf{GitHub}: \\href{https://github.com/${project.github}}{${project.github}}` : ''}

\\vspace{0.5em}`).join('\n')}` : ''}

\\end{document}`
  }

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor
    
    // Configure LaTeX syntax highlighting
    monaco.languages.setLanguageConfiguration('latex', {
      comments: {
        lineComment: '%'
      },
      brackets: [
        ['{', '}'],
        ['[', ']'],
        ['(', ')']
      ],
      autoClosingPairs: [
        { open: '{', close: '}' },
        { open: '[', close: ']' },
        { open: '(', close: ')' },
        { open: '\\begin{', close: '\\end{', notIn: ['string'] }
      ],
      surroundingPairs: [
        { open: '{', close: '}' },
        { open: '[', close: ']' },
        { open: '(', close: ')' }
      ]
    })
  }

  const handleCompile = async () => {
    if (!resume) return
    
    try {
      setIsCompiling(true)
      setActiveTab('preview')
      
      // Update the resume with the LaTeX content
      const updatedResume = {
        ...resume,
        data: {
          ...resume.data,
          latexContent: latexContent
        }
      }
      
      // Generate PDF
      const response = await fetch(`/api/resumes/${resume.id}/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ latexContent })
      })
      
      if (response.ok) {
        const result = await response.json()
        setPreviewUrl(result.pdfUrl)
        toast.success('PDF generated successfully!')
      } else {
        throw new Error('Failed to generate PDF')
      }
    } catch (error) {
      console.error('Error compiling LaTeX:', error)
      toast.error('Failed to compile LaTeX')
    } finally {
      setIsCompiling(false)
    }
  }

  const handleSave = async () => {
    if (!resume) return
    
    try {
      await onSave({
        ...resume,
        data: {
          ...resume.data,
          latexContent: latexContent
        }
      })
      toast.success('Resume saved successfully!')
    } catch (error) {
      console.error('Error saving resume:', error)
      toast.error('Failed to save resume')
    }
  }

  const handleDownload = async () => {
    if (!resume) return
    
    try {
      await onGeneratePDF(resume)
    } catch (error) {
      console.error('Error downloading PDF:', error)
      toast.error('Failed to download PDF')
    }
  }

  if (!resume) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <FaFileAlt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No resume selected</p>
          <p className="text-sm text-gray-500 mt-2">Please create or select a resume to edit</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h2 className="text-lg font-semibold text-gray-900">
              {resume.title} - LaTeX Editor
            </h2>
            {selectedTemplate && (
              <span className="text-sm text-gray-500">
                Template: {selectedTemplate.displayName}
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('code')}
              className={`px-3 py-1 text-sm rounded-md ${
                activeTab === 'code'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <FaCode className="h-4 w-4 mr-1 inline" />
              Code Editor
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-1 text-sm rounded-md ${
                activeTab === 'preview'
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <FaEye className="h-4 w-4 mr-1 inline" />
              Visual Editor
            </button>
            <div className="w-px h-6 bg-gray-300 mx-2" />
            <button
              onClick={handleCompile}
              disabled={isCompiling}
              className="btn btn-primary btn-sm"
            >
              {isCompiling ? (
                <LoadingSpinner size="sm" className="mr-2" />
              ) : (
                <FaPlay className="h-4 w-4 mr-2" />
              )}
              Recompile
            </button>
            <button
              onClick={handleSave}
              className="btn btn-outline btn-sm"
            >
              <FaSave className="h-4 w-4 mr-2" />
              Save
            </button>
            <button
              onClick={handleDownload}
              className="btn btn-primary btn-sm"
            >
              <FaDownload className="h-4 w-4 mr-2" />
              Download PDF
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Panel - Code Editor */}
        <div className={`${activeTab === 'code' ? 'flex' : 'hidden'} flex-1 flex-col`}>
          <div className="flex-1">
            <Editor
              height="100%"
              defaultLanguage="latex"
              value={latexContent}
              onChange={setLatexContent}
              onMount={handleEditorDidMount}
              theme="vs-light"
              options={{
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                fontSize: 14,
                lineNumbers: 'on',
                wordWrap: 'on',
                automaticLayout: true
              }}
            />
          </div>
        </div>

        {/* Right Panel - Preview */}
        <div className={`${activeTab === 'preview' ? 'flex' : 'hidden'} flex-1 flex-col`}>
          <div className="flex-1 bg-gray-50">
            {isCompiling ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <LoadingSpinner size="lg" className="mb-4" />
                  <p className="text-gray-600">Compiling LaTeX...</p>
                </div>
              </div>
            ) : previewUrl ? (
              <iframe
                src={previewUrl}
                className="w-full h-full border-0"
                title="Resume Preview"
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <FaEye className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">Click "Recompile" to generate preview</p>
                  <button
                    onClick={handleCompile}
                    className="btn btn-primary"
                  >
                    <FaPlay className="h-4 w-4 mr-2" />
                    Generate Preview
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default LaTeXEditor
