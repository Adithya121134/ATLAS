import type { TalentRadarCapability, TalentRadarEmployee } from '@/types/hr';
import { mockEmployees } from '@/lib/mock-data/employees';

const capabilityDescriptions: Record<string, string> = {
  'Technical Leadership': 'Employees who have demonstrated the ability to lead technical work, make architecture decisions, and guide other engineers — even without a formal leadership title.',
  'Mentoring': 'Employees who have shown capability in developing others through guidance, knowledge sharing, and skill coaching.',
  'Product Strategy': 'Employees with demonstrated ability to identify market opportunities, shape product direction, and influence product roadmap.',
  'Team Coordination': 'Employees skilled at coordinating work across multiple teams, managing dependencies, and keeping projects on track.',
  'System Design': 'Employees who have designed end-to-end technical systems or complex architectures.',
  'Cloud Architecture': 'Employees with demonstrated cloud architecture capability beyond basic usage.',
  'Process Optimization': 'Employees who have systematically identified and improved processes, workflows, or engineering practices.',
  'Technical Documentation': 'Employees who have created high-quality technical documentation used broadly by teams.',
  'Stakeholder Communication': 'Employees skilled at communicating complex technical or analytical topics to business stakeholders.',
  'ML Mentoring': 'Employees who have mentored others specifically in machine learning and AI topics.',
  'Code Review Leadership': 'Employees who have led code review culture, established standards, and driven quality improvements.',
  'Data Governance': 'Employees with hands-on data governance experience including data quality, lineage, and cataloging.',
  'ML Pipeline Engineering': 'Employees with engineering experience building ML training and serving infrastructure.',
  'Developer Experience': 'Employees focused on improving the developer tooling, workflows, and productivity environment.',
  'Incident Management': 'Employees experienced in leading production incident response and implementing reliability improvements.',
  'Architecture Consulting': 'Employees who have provided architecture guidance and consultation across multiple teams.',
  'Customer Communication': 'Employees skilled in enterprise customer communication, escalation management, and client relations.',
  'Executive Presence': 'Employees who regularly represent the organization externally or in high-stakes communication settings.',
  'Change Management': 'Employees with experience managing organizational change communication and adoption.',
  'Strategic Planning': 'Employees with demonstrated strategic planning capability at team or organizational level.',
  'Cross-functional Leadership': 'Employees who have led initiatives spanning multiple departments or disciplines.',
  'AI Product Strategy': 'Employees who have defined or contributed to AI product strategy and roadmap.',
  'AI Product Design': 'Employees with experience designing interaction patterns for AI-powered product features.',
  'Product Thinking': 'Employees who demonstrate product-level thinking — understanding user needs and translating them into solutions.',
  'Cost Optimization': 'Employees with demonstrated ability to identify and execute cost reduction initiatives.',
  'Risk Analysis': 'Employees with experience identifying, evaluating, and mitigating project or product risks.',
  'Requirements Engineering': 'Employees with structured capability in gathering, documenting, and managing requirements.',
  'Data Storytelling': 'Employees who communicate effectively through data visualization and narrative.',
  'Technical Blogging': 'Employees who create and share technical knowledge through writing.',
  'Technical Training': 'Employees who have designed and delivered technical training programs.',
  'Technical Interviewing': 'Employees who contribute to technical hiring through structured interviews and rubric design.',
  'Experiment Design': 'Employees who design rigorous experiments — A/B tests, ML experiments, or research studies.',
  'UI/UX Design': 'Employees with demonstrated user interface and experience design capability.',
  'ML Infrastructure': 'Employees with hands-on ML infrastructure experience including GPU clusters and model serving.',
  'Customer Empathy': 'Employees with deep capability in understanding customer needs through research and direct engagement.',
  'Research Methodology': 'Employees who apply structured research methodology to industry problems.',
  'Platform Design': 'Employees with experience designing developer or data platforms used by other teams.',
  'Team Building': 'Employees who have hired, onboarded, and built high-performing teams.',
};

/**
 * Talent Radar — discovers hidden and transferable capabilities across the workforce.
 * Uses employee project history, work evidence, and hidden capability data.
 * Replace with AI/API implementation when ready.
 */
export function buildTalentRadar(): TalentRadarCapability[] {
  const capabilityMap = new Map<string, TalentRadarEmployee[]>();

  mockEmployees.forEach((employee) => {
    const capabilities = [
      ...employee.hiddenCapabilities,
      ...employee.transferableSkills,
      ...employee.potentialCapabilities,
    ];

    capabilities.forEach((cap) => {
      if (!capabilityMap.has(cap.name)) {
        capabilityMap.set(cap.name, []);
      }
      const radarEmployee: TalentRadarEmployee = {
        employeeId: employee.id,
        name: employee.name,
        currentRole: employee.currentRole,
        department: employee.department,
        confidence: cap.confidence,
        evidence: cap.evidence,
        availability: employee.availability.status,
        currentProject: employee.currentProjects[0]?.name,
        upcomingProject: employee.upcomingProjects[0]?.name,
      };
      capabilityMap.get(cap.name)!.push(radarEmployee);
    });
  });

  const result: TalentRadarCapability[] = [];

  capabilityMap.forEach((employees, capabilityName) => {
    const avgConfidence =
      employees.reduce((sum, e) => sum + e.confidence, 0) / employees.length;

    result.push({
      name: capabilityName,
      type: 'hidden',
      employeeCount: employees.length,
      averageConfidence: Math.round(avgConfidence),
      description:
        capabilityDescriptions[capabilityName] ||
        `Employees with demonstrated ${capabilityName} capability.`,
      employees,
    });
  });

  return result.sort((a, b) => b.employeeCount - a.employeeCount);
}

export function getCapabilityByName(name: string): TalentRadarCapability | undefined {
  return buildTalentRadar().find((c) => c.name === name);
}
