const puppeteer = require('puppeteer');
const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class HtmlPdfService {
  constructor() {
    this.templatesDir = path.join(__dirname, '../templates/html');
    this.outputDir = path.join(__dirname, '../../public/pdfs');
    this.tempDir = path.join(__dirname, '../temp');
    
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
   * Generate PDF from resume data using HTML templates
   * @param {Object} resume - Resume document from MongoDB
   * @returns {Object} - Result object with success status and PDF URL
   */
  async generatePDF(resume) {
    try {
      const templateName = resume.templateName || resume.templateId;
      const templatePath = path.join(this.templatesDir, `${templateName}.html`);
      
      // Check if template exists
      if (!await fs.pathExists(templatePath)) {
        throw new Error(`Template ${templateName} not found at ${templatePath}`);
      }

      // Read template
      const templateContent = await fs.readFile(templatePath, 'utf8');
      
      // Prepare data for template
      const templateData = this.prepareTemplateData(resume.data);

      // Generate HTML content
      const htmlContent = this.renderTemplate(templateContent, templateData);

      // Create temporary directory for this generation
      const tempId = uuidv4();
      const tempDir = path.join(this.tempDir, tempId);
      await fs.ensureDir(tempDir);

      // Write HTML file
      const htmlFile = path.join(tempDir, 'resume.html');
      await fs.writeFile(htmlFile, htmlContent, 'utf8');

      // Generate PDF using Puppeteer
      const pdfPath = await this.generatePdfFromHtml(htmlFile);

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
   * Generate PDF from HTML file using Puppeteer
   * @param {String} htmlFile - Path to HTML file
   * @returns {String} - Path to generated PDF
   */
  async generatePdfFromHtml(htmlFile) {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    try {
      const page = await browser.newPage();
      
      // Load HTML file
      const htmlContent = await fs.readFile(htmlFile, 'utf8');
      await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
      
      // Generate PDF
      const pdfPath = htmlFile.replace('.html', '.pdf');
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        printBackground: true,
        margin: {
          top: '0.5in',
          right: '0.5in',
          bottom: '0.5in',
          left: '0.5in'
        }
      });
      
      return pdfPath;
    } finally {
      await browser.close();
    }
  }

  /**
   * Render HTML template with data
   * @param {String} template - HTML template content
   * @param {Object} data - Template data
   * @returns {String} - Rendered HTML
   */
  renderTemplate(template, data) {
    let html = template;
    
    // Replace template variables
    html = html.replace(/\{\{personalInfo\.fullName\}\}/g, data.personalInfo.fullName || '');
    html = html.replace(/\{\{personalInfo\.email\}\}/g, data.personalInfo.email || '');
    html = html.replace(/\{\{personalInfo\.phone\}\}/g, data.personalInfo.phone || '');
    html = html.replace(/\{\{personalInfo\.address\}\}/g, data.personalInfo.address || '');
    html = html.replace(/\{\{personalInfo\.website\}\}/g, data.personalInfo.website || '');
    html = html.replace(/\{\{personalInfo\.linkedin\}\}/g, data.personalInfo.linkedin || '');
    html = html.replace(/\{\{personalInfo\.github\}\}/g, data.personalInfo.github || '');
    html = html.replace(/\{\{summary\}\}/g, data.summary || '');
    
    // Handle conditional blocks
    html = html.replace(/\{\{#if personalInfo\.email\}\}(.*?)\{\{\/if\}\}/gs, data.personalInfo.email ? '$1' : '');
    html = html.replace(/\{\{#if personalInfo\.phone\}\}(.*?)\{\{\/if\}\}/gs, data.personalInfo.phone ? '$1' : '');
    html = html.replace(/\{\{#if personalInfo\.address\}\}(.*?)\{\{\/if\}\}/gs, data.personalInfo.address ? '$1' : '');
    html = html.replace(/\{\{#if personalInfo\.website\}\}(.*?)\{\{\/if\}\}/gs, data.personalInfo.website ? '$1' : '');
    html = html.replace(/\{\{#if personalInfo\.linkedin\}\}(.*?)\{\{\/if\}\}/gs, data.personalInfo.linkedin ? '$1' : '');
    html = html.replace(/\{\{#if personalInfo\.github\}\}(.*?)\{\{\/if\}\}/gs, data.personalInfo.github ? '$1' : '');
    html = html.replace(/\{\{#if summary\}\}(.*?)\{\{\/if\}\}/gs, data.summary ? '$1' : '');
    
    // Handle work experience
    if (data.workExperience && data.workExperience.length > 0) {
      const workExpHtml = data.workExperience.map(work => `
        <div class="work-item">
          <h3>${work.position} - ${work.company}</h3>
          <div class="work-meta">
            ${work.location ? `<span class="location">${work.location}</span>` : ''}
            ${work.startDate ? `<span class="dates">${work.startDate}${work.endDate ? ` - ${work.endDate}` : ''}</span>` : ''}
          </div>
          ${work.description ? `<p class="description">${work.description}</p>` : ''}
          ${work.achievements && work.achievements.length > 0 ? `
            <ul class="achievements">
              ${work.achievements.map(achievement => `<li>${achievement}</li>`).join('')}
            </ul>
          ` : ''}
        </div>
      `).join('');
      
      html = html.replace(/\{\{#if workExperience\}\}(.*?)\{\{\/if\}\}/gs, workExpHtml);
    } else {
      html = html.replace(/\{\{#if workExperience\}\}(.*?)\{\{\/if\}\}/gs, '');
    }
    
    // Handle education
    if (data.education && data.education.length > 0) {
      const educationHtml = data.education.map(edu => `
        <div class="education-item">
          <h3>${edu.degree} - ${edu.institution}</h3>
          <div class="education-meta">
            ${edu.field ? `<span class="field">${edu.field}</span>` : ''}
            ${edu.location ? `<span class="location">${edu.location}</span>` : ''}
            ${edu.startDate ? `<span class="dates">${edu.startDate}${edu.endDate ? ` - ${edu.endDate}` : ''}</span>` : ''}
          </div>
          ${edu.gpa ? `<p class="gpa">GPA: ${edu.gpa}</p>` : ''}
          ${edu.description ? `<p class="description">${edu.description}</p>` : ''}
        </div>
      `).join('');
      
      html = html.replace(/\{\{#if education\}\}(.*?)\{\{\/if\}\}/gs, educationHtml);
    } else {
      html = html.replace(/\{\{#if education\}\}(.*?)\{\{\/if\}\}/gs, '');
    }
    
    // Handle skills
    if (data.skills && data.skills.length > 0) {
      const skillsHtml = data.skills.map(skill => `
        <div class="skill-category">
          <h4>${skill.category}</h4>
          <p>${(skill.items || []).join(', ')}</p>
        </div>
      `).join('');
      
      html = html.replace(/\{\{#if skills\}\}(.*?)\{\{\/if\}\}/gs, skillsHtml);
    } else {
      html = html.replace(/\{\{#if skills\}\}(.*?)\{\{\/if\}\}/gs, '');
    }
    
    return html;
  }

  /**
   * Prepare resume data for template rendering
   * @param {Object} data - Resume data from MongoDB
   * @returns {Object} - Formatted data for template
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
      }))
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
}

module.exports = new HtmlPdfService();
