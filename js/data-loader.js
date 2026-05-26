const API_BASE = 'api/index.php?entity=';

function esc(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function sanitizeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;')
        .replace(/\n/g, '<br>');
}

async function fetchData(entity) {
    try {
        const response = await fetch(API_BASE + entity);
        if (!response.ok) throw new Error('Network response was not ok');
        return await response.json();
    } catch (error) {
        console.error('Error fetching data:', error);
        return null;
    }
}

async function loadProfile() {
    const profile = await fetchData('profile');
    if (profile) {
        const logo = document.querySelector('.logo');
        if (logo) logo.textContent = esc(profile.logo_text) || 'J.Sample';

        const greeting = document.querySelector('.hero-greeting');
        if (greeting) greeting.textContent = esc(profile.greeting) || 'Hello, I am';

        const name = document.querySelector('.hero-heading');
        if (name) name.textContent = esc(profile.name) || 'John Sample';

        const subtitle = document.querySelector('.hero-heading-subtitle');
        if (subtitle) subtitle.textContent = esc(profile.subtitle) || 'UI/UX Designer & Software Developer';

        const heroImg = document.querySelector('.hero-img img');
        if (heroImg && profile.hero_image) heroImg.src = profile.hero_image;

        const aboutText = document.querySelector('.about-descr');
        if (aboutText && profile.about_text) {
            aboutText.innerHTML = sanitizeHtml(profile.about_text);
        }
    }
}

async function loadSocialLinks() {
    const links = await fetchData('social-links');
    if (links && links.length > 0) {
        const socialContainers = document.querySelectorAll('.social-links-row');
        socialContainers.forEach(container => {
            container.innerHTML = links.map(link => `
                <a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">
                    <img src="${esc(link.icon)}" alt="Link to ${esc(link.platform)} profile" />
                </a>
            `).join('');
        });
    }
}

async function loadSkills() {
    const skills = await fetchData('skills');
    if (skills && skills.length > 0) {
        const skillsContainer = document.querySelector('.about-skills');
        if (skillsContainer) {
            skillsContainer.innerHTML = skills.map(skill => `
                <div class="skill">
                    <div class="skill-title">${esc(skill.name)}</div>
                    <div class="skill-percent">${esc(skill.percentage)}%</div>
                    <div class="skill-bar__progress">
                        <div class="skill-bar__fill" data-progress="${esc(skill.percentage)}"></div>
                    </div>
                </div>
            `).join('');

            setTimeout(() => {
                const skillBars = document.querySelectorAll(".skill");
                skillBars.forEach((skillBar) => {
                    const fill = skillBar.querySelector(".skill-bar__fill");
                    const percentage = skillBar.querySelector(".skill-percent");
                    const progress = parseInt(fill.getAttribute("data-progress"), 10);
                    fill.style.width = `${progress}%`;

                    let counter = 0;
                    const interval = setInterval(() => {
                        if (counter <= progress) {
                            percentage.textContent = `${counter}%`;
                            counter++;
                        } else {
                            clearInterval(interval);
                        }
                    }, 1500 / progress);
                });
            }, 100);
        }
    }
}

async function loadServices() {
    const services = await fetchData('services');
    if (services && services.length > 0) {
        const servicesContainer = document.querySelector('.services-row');
        if (servicesContainer) {
            servicesContainer.innerHTML = services.map((service, index) => `
                <div class="service-card" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="${(index + 1) * 150}">
                    <img class="service-card-img" src="${esc(service.icon)}" alt="" />
                    <h3 class="service-card-title">${esc(service.title)}</h3>
                    <p>${esc(service.description)}</p>
                </div>
            `).join('');
        }
    }
}

async function loadEducation() {
    const education = await fetchData('education');
    if (education && education.length > 0) {
        const educationColumn = document.querySelector('.timeline-column:first-of-type .timeline-items');
        if (educationColumn) {
            educationColumn.innerHTML = education.map(edu => `
                <div class="timeline-item">
                    <div class="timeline-item-year">${esc(edu.year_from)} - ${esc(edu.year_to)}</div>
                    <div class="timeline-item-content">
                        <h4 class="timeline-item-title">${esc(edu.title)}</h4>
                        <p class="timeline-item-location">${esc(edu.location)}</p>
                        <p class="timeline-item-description">${esc(edu.description || '')}</p>
                    </div>
                </div>
            `).join('');
        }
    }
}

async function loadWorkExperience() {
    const work = await fetchData('work-experience');
    if (work && work.length > 0) {
        const workColumn = document.querySelector('.timeline-column:last-of-type .timeline-items');
        if (workColumn) {
            workColumn.innerHTML = work.map(w => `
                <div class="timeline-item">
                    <div class="timeline-item-year">${esc(w.year_from)} - ${esc(w.year_to)}</div>
                    <div class="timeline-item-content">
                        <h4 class="timeline-item-title">${esc(w.title)}</h4>
                        <p class="timeline-item-location">${esc(w.company)}, ${esc(w.location)}</p>
                        <p class="timeline-item-description">${esc(w.description || '')}</p>
                    </div>
                </div>
            `).join('');
        }
    }
}

async function loadAchievements() {
    const achievements = await fetchData('achievements');
    if (achievements && achievements.length > 0) {
        const achievementsContainer = document.querySelector('.achievements-row');
        if (achievementsContainer) {
            achievementsContainer.innerHTML = achievements.map((ach, index) => `
                <div class="achievement-card" data-aos="fade-up" data-aos-duration="1000" data-aos-delay="${(index + 1) * 150}">
                    <div class="achievement-icon">
                        <img src="${esc(ach.image)}" alt="${esc(ach.title)}" />
                    </div>
                    <h3 class="achievement-title">${esc(ach.title)}</h3>
                    <p class="achievement-year">${esc(ach.year)}</p>
                    <p class="achievement-description">${esc(ach.description || '')}</p>
                </div>
            `).join('');
        }
    }
}

function formatUrl(url) {
    if (!url || url === '#!') return '#!';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    if (url.startsWith('//')) return 'https:' + url;
    if (url.startsWith('/')) return url;
    return 'https://' + url;
}

async function loadProjects() {
    const projects = await fetchData('projects');
    if (projects && projects.length > 0) {
        const projectsContainer = document.querySelector('.projects-row');
        if (projectsContainer) {
            projectsContainer.innerHTML = projects.map((project, index) => {
                const projectUrl = formatUrl(project.url);
                return `
                <div class="project-box" data-aos="fade-zoom-in" data-aos-easing="ease-in-out" data-aos-delay="${index * 300}" data-aos-duration="1000">
                    <a href="${esc(projectUrl)}">
                        <img class="project-img" src="${esc(project.image)}" alt="${esc(project.title)}" />
                        <div class="project-mask">
                            <div class="project-caption">
                                <h5 class="white">${esc(project.title)}</h5>
                                <p class="white">${esc(project.category)}</p>
                            </div>
                        </div>
                    </a>
                </div>
            `;
            }).join('');
        }
    }
}

async function loadAllData() {
    await Promise.all([
        loadProfile(),
        loadSocialLinks(),
        loadSkills(),
        loadServices(),
        loadEducation(),
        loadWorkExperience(),
        loadAchievements(),
        loadProjects()
    ]);
}

document.addEventListener('DOMContentLoaded', () => {
    loadAllData();
});
