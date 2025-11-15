import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTemplate } from './TemplateContext';
import { templatesService, type Template } from '../../services/templates';

export default function TemplateList() {
  const { addBlock } = useTemplate();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'blocks' | 'projects'>('blocks');
  const [projects, setProjects] = useState<Template[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [hoveredProject, setHoveredProject] = useState<string | null>(null);

  // Load user's projects
  useEffect(() => {
    const loadProjects = async () => {
      if (activeTab === 'projects') {
        try {
          setLoading(true);
          const userProjects = await templatesService.getAll();
          setProjects(userProjects);
        } catch (error) {
          console.error('Failed to load projects:', error);
        } finally {
          setLoading(false);
        }
      }
    };

    loadProjects();
  }, [activeTab]);

  const filteredProjects = projects.filter(project =>
    project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleProjectClick = (project: Template) => {
    // Navigate to view/edit mode for the selected template
    navigate(`/dashboard/templates/${project.id}`);
  };

  const handleProjectHover = (projectId: string | null) => {
    setHoveredProject(projectId);
  };

  return (
    <aside className="template-list">
      {/* Tab Navigation */}
      <div className="tab-navigation">
        <button
          className={`tab-btn ${activeTab === 'blocks' ? 'active' : ''}`}
          onClick={() => setActiveTab('blocks')}
        >
          Blocks
        </button>
        <button
          className={`tab-btn ${activeTab === 'projects' ? 'active' : ''}`}
          onClick={() => setActiveTab('projects')}
        >
          Projects
        </button>
      </div>

      {activeTab === 'blocks' && (
        <>
          <h3>Blocks</h3>
          <div className="block-buttons">
            <button onClick={() => addBlock('header')} title="Header">📄 Header</button>
            <button onClick={() => addBlock('text')} title="Text">📝 Text</button>
            <button onClick={() => addBlock('image')} title="Image">🖼️ Image</button>
            <button onClick={() => addBlock('button')} title="Button">🔘 Button</button>
            <button onClick={() => addBlock('divider')} title="Divider">━ Divider</button>
            <button onClick={() => addBlock('frame')} title="Frame">▭ Frame</button>
          </div>
        </>
      )}

      {activeTab === 'projects' && (
        <>
          <h3>Projects</h3>

          {/* Search Bar */}
          <div className="search-container">
            <input
              type="text"
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          {/* Projects List */}
          <div className="projects-list">
            {loading ? (
              <div className="loading">Loading projects...</div>
            ) : filteredProjects.length === 0 ? (
              <div className="no-projects">
                {searchTerm ? 'No projects found' : 'No projects yet'}
              </div>
            ) : (
              filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className="project-item"
                  onClick={() => handleProjectClick(project)}
                  onMouseEnter={() => handleProjectHover(project.id)}
                  onMouseLeave={() => handleProjectHover(null)}
                >
                  <div className="project-info">
                    <div className="project-name">{project.name}</div>
                    <div className="project-subject">{project.subject}</div>
                  </div>

                  {/* Hover Preview */}
                  {hoveredProject === project.id && (
                    <div className="project-preview">
                      <div className="preview-content">
                        <strong>{project.name}</strong>
                        <p>{project.subject}</p>
                        <small>Variables: {project.variables.join(', ')}</small>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </>
      )}
    </aside>
  );
}
