import { useState } from 'react'
import { FaFileAlt, FaFolder, FaFolderOpen, FaChevronRight, FaChevronDown } from 'react-icons/fa'

function FileExplorer({ templates = [], selectedTemplate, onTemplateSelect }) {
  const [expandedFolders, setExpandedFolders] = useState(['templates'])

  const toggleFolder = (folderName) => {
    setExpandedFolders(prev => 
      prev.includes(folderName)
        ? prev.filter(f => f !== folderName)
        : [...prev, folderName]
    )
  }

  const fileStructure = [
    {
      name: 'templates',
      type: 'folder',
      children: templates.map(template => ({
        name: `${template.name}.tex`,
        type: 'file',
        template: template,
        path: `templates/${template.name}.tex`
      }))
    }
  ]

  const renderFileItem = (item, level = 0) => {
    const isExpanded = expandedFolders.includes(item.name)
    const isSelected = selectedTemplate && item.template?.id === selectedTemplate.id

    if (item.type === 'folder') {
      return (
        <div key={item.name}>
          <div
            className="flex items-center py-1 px-2 hover:bg-gray-100 cursor-pointer"
            style={{ paddingLeft: `${level * 12 + 8}px` }}
            onClick={() => toggleFolder(item.name)}
          >
            {isExpanded ? (
              <FaChevronDown className="h-3 w-3 mr-1 text-gray-500" />
            ) : (
              <FaChevronRight className="h-3 w-3 mr-1 text-gray-500" />
            )}
            {isExpanded ? (
              <FaFolderOpen className="h-4 w-4 mr-2 text-blue-500" />
            ) : (
              <FaFolder className="h-4 w-4 mr-2 text-blue-500" />
            )}
            <span className="text-sm text-gray-700">{item.name}</span>
          </div>
          {isExpanded && item.children && (
            <div>
              {item.children.map(child => renderFileItem(child, level + 1))}
            </div>
          )}
        </div>
      )
    }

    return (
      <div
        key={item.path}
        className={`flex items-center py-1 px-2 hover:bg-gray-100 cursor-pointer ${
          isSelected ? 'bg-blue-100 text-blue-700' : ''
        }`}
        style={{ paddingLeft: `${level * 12 + 8}px` }}
        onClick={() => onTemplateSelect(item.template)}
      >
        <FaFileAlt className="h-4 w-4 mr-2 text-gray-500" />
        <span className="text-sm text-gray-700">{item.name}</span>
      </div>
    )
  }

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-full overflow-y-auto">
      <div className="p-3 border-b border-gray-200">
        <h3 className="text-sm font-medium text-gray-900">File Explorer</h3>
      </div>
      <div className="py-2">
        {fileStructure.map(item => renderFileItem(item))}
      </div>
    </div>
  )
}

export default FileExplorer
