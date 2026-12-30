// Words too common to say anything about a match
const GENERIC = new Set(
  'and the for with from into web app apps dev development design system systems data model models review testing management engineering text to of in on'.split(' ')
);

const words = (text) =>
  String(text || '')
    .toLowerCase()
    .split(/[^a-z0-9+#.]+/)
    .map((word) => word.replace(/^\.+|\.+$/g, ''))
    .filter((word) => word.length > 1 && !GENERIC.has(word));

/**
 * Backup for AI matching: ranks people by how many of their skills the project mentions.
 * People with no skill in common are left out.
 */
module.exports = function matchBySkills(project, users) {
  const projectWords = new Set(
    words([project.title, project.description, project.category, ...(project.tags || [])].join(' '))
  );

  return users
    .map((user) => {
      const skills = [...new Set([...(user.skills || []), ...(user.expertise || [])])];
      return { user, shared: skills.filter((skill) => words(skill).some((word) => projectWords.has(word))) };
    })
    .filter(({ shared }) => shared.length > 0)
    .sort((a, b) => b.shared.length - a.shared.length);
};
