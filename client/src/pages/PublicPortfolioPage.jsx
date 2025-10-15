import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { FaGithub, FaLinkedin, FaGlobe, FaEnvelope, FaPhone } from 'react-icons/fa'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

function PublicPortfolioPage() {
  const { username } = useParams()
  const [portfolio, setPortfolio] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadPortfolio()
  }, [username])

  const loadPortfolio = async () => {
    try {
      setIsLoading(true)
      // TODO: Implement API call to get public portfolio
      // const response = await portfolioAPI.getPublicPortfolio(username)
      // setPortfolio(response.data.portfolio)
      
      // Mock data for now
      setTimeout(() => {
        setPortfolio({
          title: 'John Doe Portfolio',
          data: {
            hero: {
              name: 'John Doe',
              title: 'Full Stack Developer',
              subtitle: 'Building amazing web applications'
            }
          }
        })
        setIsLoading(false)
      }, 1000)
    } catch (error) {
      console.error('Error loading portfolio:', error)
      toast.error('Failed to load portfolio')
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return <LoadingSpinner size="lg" className="py-12" />
  }

  if (!portfolio) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Portfolio Not Found</h1>
          <p className="text-gray-600 mb-6">This portfolio is not available or has been removed.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-50 to-blue-50 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-4">
            {portfolio.data.hero.name}
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            {portfolio.data.hero.title}
          </p>
          <p className="text-lg text-gray-500 mb-8">
            {portfolio.data.hero.subtitle}
          </p>
          
          <div className="flex justify-center space-x-4">
            <a
              href={`mailto:${portfolio.data.hero.email}`}
              className="p-3 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow"
            >
              <FaEnvelope className="h-6 w-6 text-gray-600" />
            </a>
            <a
              href={portfolio.data.hero.linkedin}
              className="p-3 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow"
            >
              <FaLinkedin className="h-6 w-6 text-gray-600" />
            </a>
            <a
              href={portfolio.data.hero.github}
              className="p-3 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow"
            >
              <FaGithub className="h-6 w-6 text-gray-600" />
            </a>
            <a
              href={portfolio.data.hero.website}
              className="p-3 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow"
            >
              <FaGlobe className="h-6 w-6 text-gray-600" />
            </a>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">About Me</h2>
          <p className="text-lg text-gray-600 text-center">
            This is a sample portfolio. The actual portfolio content will be displayed here when the portfolio editor is implemented.
          </p>
        </div>
      </section>

      {/* Skills Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Skills</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['JavaScript', 'React', 'Node.js', 'Python', 'MongoDB', 'PostgreSQL', 'AWS', 'Docker'].map((skill) => (
              <div key={skill} className="bg-white rounded-lg p-4 text-center shadow-sm">
                <span className="text-gray-700 font-medium">{skill}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Projects Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Projects</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[1, 2, 3, 4].map((project) => (
              <div key={project} className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Project {project}
                </h3>
                <p className="text-gray-600 mb-4">
                  This is a sample project description. The actual project details will be displayed here.
                </p>
                <div className="flex space-x-2">
                  <a
                    href="#"
                    className="text-primary-600 hover:text-primary-700 font-medium"
                  >
                    View Project
                  </a>
                  <a
                    href="#"
                    className="text-gray-600 hover:text-gray-700 font-medium"
                  >
                    GitHub
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Get In Touch</h2>
          <p className="text-xl text-primary-100 mb-8">
            I'm always interested in new opportunities and exciting projects.
          </p>
          <a
            href={`mailto:${portfolio.data.hero.email}`}
            className="bg-white text-primary-600 px-8 py-3 rounded-lg text-lg font-medium hover:bg-gray-100 transition-colors"
          >
            Contact Me
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; 2024 {portfolio.data.hero.name}. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default PublicPortfolioPage

