const fs = require('fs-extra');
const path = require('path');
const { exec } = require('child_process');
const { promisify } = require('util');
const Handlebars = require('handlebars');
const { v4: uuidv4 } = require('uuid');

const execAsync = promisify(exec);

class LaTeXService {
  constructor() {
    this.templatesDir = path.join(__dirname, '../templates');
    this.outputDir = path.join(__dirname, '../../public/pdfs');
    this.tempDir = path.join(__dirname, '../temp');
    this.dockerImage = process.env.LATEX_DOCKER_IMAGE || 'texlive/texlive:latest';
    
    // Ensure directories exist
    this.ensureDirectories();
  }

  async ensureDirectories() {
    try {
      await fs.ensureDir(this.templatesDir);
      await fs.ensureDir(this.outputDir);
      await fs.ensureDir(this.tempDir);
    } catch (error) {
      console.error('Error creating directories:', error);
    }
  }

  /**
   * Generate PDF from resume data using LaTeX
   * @param {Object} resume - Resume document from MongoDB
   * @returns {Object} - Result object with success status and PDF URL
   */
  async generatePDF(resume) {
    try {
      const templateId = resume.templateId;
      const templateName = resume.templateName || templateId;
      const templatePath = path.join(this.templatesDir, `${templateName}.tex`);
      
      // Check if template exists
      if (!await fs.pathExists(templatePath)) {
        throw new Error(`Template ${templateName} not found at ${templatePath}`);
      }

      // Read template
      const templateContent = await fs.readFile(templatePath, 'utf8');
      
      // Prepare data for template
      const templateData = this.prepareTemplateData(resume.data);

      // Use simple string replacement instead of Handlebars to avoid LaTeX conflicts
      let latexContent = templateContent;
      
      // Replace basic template variables
      latexContent = latexContent.replace(/\{\{personalInfo\.fullName\}\}/g, templateData.personalInfo.fullName || '');
      latexContent = latexContent.replace(/\{\{personalInfo\.email\}\}/g, templateData.personalInfo.email || '');
      latexContent = latexContent.replace(/\{\{personalInfo\.phone\}\}/g, templateData.personalInfo.phone || '');
      latexContent = latexContent.replace(/\{\{personalInfo\.address\}\}/g, templateData.personalInfo.address || '');
      latexContent = latexContent.replace(/\{\{personalInfo\.website\}\}/g, templateData.personalInfo.website || '');
      latexContent = latexContent.replace(/\{\{personalInfo\.linkedin\}\}/g, templateData.personalInfo.linkedin || '');
      latexContent = latexContent.replace(/\{\{personalInfo\.github\}\}/g, templateData.personalInfo.github || '');
      latexContent = latexContent.replace(/\{\{summary\}\}/g, templateData.summary || '');
      
      // Remove conditional blocks that are empty
      latexContent = latexContent.replace(/\{\{#if personalInfo\.email\}\}(.*?)\{\{\/if\}\}/gs, templateData.personalInfo.email ? '$1' : '');
      latexContent = latexContent.replace(/\{\{#if personalInfo\.phone\}\}(.*?)\{\{\/if\}\}/gs, templateData.personalInfo.phone ? '$1' : '');
      latexContent = latexContent.replace(/\{\{#if personalInfo\.address\}\}(.*?)\{\{\/if\}\}/gs, templateData.personalInfo.address ? '$1' : '');
      latexContent = latexContent.replace(/\{\{#if personalInfo\.website\}\}(.*?)\{\{\/if\}\}/gs, templateData.personalInfo.website ? '$1' : '');
      latexContent = latexContent.replace(/\{\{#if personalInfo\.linkedin\}\}(.*?)\{\{\/if\}\}/gs, templateData.personalInfo.linkedin ? '$1' : '');
      latexContent = latexContent.replace(/\{\{#if personalInfo\.github\}\}(.*?)\{\{\/if\}\}/gs, templateData.personalInfo.github ? '$1' : '');
      latexContent = latexContent.replace(/\{\{#if summary\}\}(.*?)\{\{\/if\}\}/gs, templateData.summary ? '$1' : '');

      // Create temporary directory for this generation
      const tempId = uuidv4();
      const tempDir = path.join(this.tempDir, tempId);
      await fs.ensureDir(tempDir);

      // Write LaTeX file
      const texFile = path.join(tempDir, 'resume.tex');
      await fs.writeFile(texFile, latexContent, 'utf8');

      // Copy any additional template files
      await this.copyTemplateAssets(templateId, tempDir);

      // Compile LaTeX to PDF
      const pdfPath = await this.compileLaTeX(tempDir, texFile);

      // Move PDF to output directory
      const outputFileName = `${resume._id}_${Date.now()}.pdf`;
      const outputPath = path.join(this.outputDir, outputFileName);
      await fs.move(pdfPath, outputPath);

      // Clean up temporary directory
      await fs.remove(tempDir);

      // Generate public URL
      const pdfUrl = `${process.env.BACKEND_URL || 'http://localhost:5000'}/public/pdfs/${outputFileName}`;

      return {
        success: true,
        pdfUrl,
        outputPath,
        fileName: outputFileName
      };

    } catch (error) {
      console.error('PDF generation error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Prepare resume data for template rendering
   * @param {Object} data - Resume data from MongoDB
   * @returns {Object} - Formatted data for Handlebars template
   */
  prepareTemplateData(data) {
    const templateData = {
      // Personal Information
      personalInfo: {
        firstName: data.personalInfo?.firstName || '',
        lastName: data.personalInfo?.lastName || '',
        fullName: `${data.personalInfo?.firstName || ''} ${data.personalInfo?.lastName || ''}`.trim(),
        email: data.personalInfo?.email || '',
        phone: data.personalInfo?.phone || '',
        address: this.formatAddress(data.personalInfo?.address),
        website: data.personalInfo?.website || '',
        linkedin: data.personalInfo?.linkedin || '',
        github: data.personalInfo?.github || ''
      },
      
      // Professional Summary
      summary: data.summary || '',
      
      // Work Experience
      workExperience: (data.workExperience || []).map(work => ({
        company: work.company || '',
        position: work.position || '',
        location: work.location || '',
        startDate: this.formatDate(work.startDate),
        endDate: work.current ? 'Present' : this.formatDate(work.endDate),
        current: work.current || false,
        description: work.description || '',
        achievements: work.achievements || []
      })),
      
      // Education
      education: (data.education || []).map(edu => ({
        institution: edu.institution || '',
        degree: edu.degree || '',
        field: edu.field || '',
        location: edu.location || '',
        startDate: this.formatDate(edu.startDate),
        endDate: edu.current ? 'Present' : this.formatDate(edu.endDate),
        current: edu.current || false,
        gpa: edu.gpa || '',
        description: edu.description || ''
      })),
      
      // Skills
      skills: (data.skills || []).map(skill => ({
        category: skill.category || '',
        items: skill.items || []
      })),
      
      // Projects
      projects: (data.projects || []).map(project => ({
        name: project.name || '',
        description: project.description || '',
        technologies: project.technologies || [],
        startDate: this.formatDate(project.startDate),
        endDate: project.current ? 'Present' : this.formatDate(project.endDate),
        current: project.current || false,
        url: project.url || '',
        github: project.github || '',
        achievements: project.achievements || []
      })),
      
      // Certifications
      certifications: (data.certifications || []).map(cert => ({
        name: cert.name || '',
        issuer: cert.issuer || '',
        date: this.formatDate(cert.date),
        expiryDate: this.formatDate(cert.expiryDate),
        credentialId: cert.credentialId || '',
        url: cert.url || ''
      })),
      
      // Languages
      languages: (data.languages || []).map(lang => ({
        language: lang.language || '',
        proficiency: lang.proficiency || ''
      })),
      
      // Additional Information
      additionalInfo: {
        interests: data.additionalInfo?.interests || [],
        volunteerWork: (data.additionalInfo?.volunteerWork || []).map(vol => ({
          organization: vol.organization || '',
          role: vol.role || '',
          startDate: this.formatDate(vol.startDate),
          endDate: this.formatDate(vol.endDate),
          description: vol.description || ''
        })),
        publications: (data.additionalInfo?.publications || []).map(pub => ({
          title: pub.title || '',
          publisher: pub.publisher || '',
          date: this.formatDate(pub.date),
          url: pub.url || ''
        }))
      }
    };

    return templateData;
  }

  /**
   * Format address object into string
   * @param {Object} address - Address object
   * @returns {String} - Formatted address string
   */
  formatAddress(address) {
    if (!address) return '';
    
    const parts = [
      address.street,
      address.city,
      address.state,
      address.zipCode,
      address.country
    ].filter(Boolean);
    
    return parts.join(', ');
  }

  /**
   * Format date for display
   * @param {Date|String} date - Date to format
   * @returns {String} - Formatted date string
   */
  formatDate(date) {
    if (!date) return '';
    
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';
    
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long'
    });
  }

  /**
   * Copy template assets to temporary directory
   * @param {String} templateId - Template identifier
   * @param {String} tempDir - Temporary directory path
   */
  async copyTemplateAssets(templateId, tempDir) {
    try {
      const assetsDir = path.join(this.templatesDir, templateId);
      if (await fs.pathExists(assetsDir)) {
        await fs.copy(assetsDir, tempDir);
      }
    } catch (error) {
      console.warn('Error copying template assets:', error);
    }
  }

  /**
   * Compile LaTeX to PDF using Docker
   * @param {String} tempDir - Temporary directory containing LaTeX files
   * @param {String} texFile - Path to main LaTeX file
   * @returns {String} - Path to generated PDF
   */
  async compileLaTeX(tempDir, texFile) {
    const fileName = path.basename(texFile, '.tex');
    const pdfFile = path.join(tempDir, `${fileName}.pdf`);
    
    try {
      // Use Docker to compile LaTeX
      const dockerCommand = `docker run --rm -v "${tempDir}:/workspace" -w /workspace ${this.dockerImage} pdflatex -interaction=nonstopmode ${fileName}.tex`;
      
      console.log('Compiling LaTeX with Docker:', dockerCommand);
      
      const { stdout, stderr } = await execAsync(dockerCommand);
      
      if (stderr && !stderr.includes('Warning')) {
        console.warn('LaTeX compilation warnings:', stderr);
      }
      
      // Check if PDF was generated
      if (!await fs.pathExists(pdfFile)) {
        throw new Error('PDF generation failed - no output file created');
      }
      
      return pdfFile;
      
    } catch (error) {
      // Fallback to local LaTeX installation if Docker fails
      console.warn('Docker compilation failed, trying local LaTeX:', error.message);
      return await this.compileLaTeXLocal(tempDir, texFile);
    }
  }

  /**
   * Compile LaTeX using local installation (fallback)
   * @param {String} tempDir - Temporary directory containing LaTeX files
   * @param {String} texFile - Path to main LaTeX file
   * @returns {String} - Path to generated PDF
   */
  async compileLaTeXLocal(tempDir, texFile) {
    const fileName = path.basename(texFile, '.tex');
    const pdfFile = path.join(tempDir, `${fileName}.pdf`);
    
    try {
      const command = `cd "${tempDir}" && pdflatex -interaction=nonstopmode ${fileName}.tex`;
      
      console.log('Compiling LaTeX locally:', command);
      
      const { stdout, stderr } = await execAsync(command);
      
      if (stderr && !stderr.includes('Warning')) {
        console.warn('LaTeX compilation warnings:', stderr);
      }
      
      // Check if PDF was generated
      if (!await fs.pathExists(pdfFile)) {
        throw new Error('PDF generation failed - no output file created');
      }
      
      return pdfFile;
      
    } catch (error) {
      throw new Error(`LaTeX compilation failed: ${error.message}`);
    }
  }

  /**
   * Get available templates
   * @returns {Array} - Array of template information
   */
  async getAvailableTemplates() {
    try {
      const files = await fs.readdir(this.templatesDir);
      const templates = files
        .filter(file => file.endsWith('.tex'))
        .map(file => ({
          id: path.basename(file, '.tex'),
          name: path.basename(file, '.tex'),
          filePath: path.join(this.templatesDir, file)
        }));
      
      return templates;
    } catch (error) {
      console.error('Error getting templates:', error);
      return [];
    }
  }

  /**
   * Clean up old PDF files
   * @param {Number} maxAge - Maximum age in milliseconds (default: 7 days)
   */
  async cleanupOldPDFs(maxAge = 7 * 24 * 60 * 60 * 1000) {
    try {
      const files = await fs.readdir(this.outputDir);
      const now = Date.now();
      
      for (const file of files) {
        if (file.endsWith('.pdf')) {
          const filePath = path.join(this.outputDir, file);
          const stats = await fs.stat(filePath);
          
          if (now - stats.mtime.getTime() > maxAge) {
            await fs.remove(filePath);
            console.log(`Cleaned up old PDF: ${file}`);
          }
        }
      }
    } catch (error) {
      console.error('Error cleaning up PDFs:', error);
    }
  }
}

module.exports = new LaTeXService();

