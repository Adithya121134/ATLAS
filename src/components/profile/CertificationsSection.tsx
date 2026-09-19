import React, { useState } from 'react';
import { useEmployee } from '../../context/EmployeeContext';
import { CertificationEntry } from '../../types/employee';
import { Surface, SectionHeader, EmptyState } from '../common/Primitives';
import { Plus, Trash2, Edit2, Award, ExternalLink, X } from 'lucide-react';

export function CertificationsSection() {
  const { profile, addCertification, updateCertification, deleteCertification } = useEmployee();

  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [draft, setDraft] = useState<Omit<CertificationEntry, 'id'>>({
    certificationName: '',
    issuingOrganization: '',
    issueDate: '',
    credentialUrl: '',
    relatedSkills: [],
  });
  const [skillInput, setSkillInput] = useState('');

  const handleStartAdd = () => {
    setDraft({
      certificationName: '',
      issuingOrganization: '',
      issueDate: '',
      credentialUrl: '',
      relatedSkills: [],
    });
    setSkillInput('');
    setIsAddingNew(true);
    setEditingId(null);
  };

  const handleStartEdit = (cert: CertificationEntry) => {
    setDraft({
      certificationName: cert.certificationName,
      issuingOrganization: cert.issuingOrganization,
      issueDate: cert.issueDate,
      credentialUrl: cert.credentialUrl || '',
      relatedSkills: [...cert.relatedSkills],
    });
    setSkillInput(cert.relatedSkills.join(', '));
    setEditingId(cert.id);
    setIsAddingNew(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.certificationName.trim()) return;

    let finalSkills = [...draft.relatedSkills];
    if (skillInput.trim()) {
      finalSkills = skillInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }

    const payload = {
      ...draft,
      relatedSkills: finalSkills,
    };

    if (editingId) {
      updateCertification(editingId, payload);
      setEditingId(null);
    } else if (isAddingNew) {
      addCertification(payload);
      setIsAddingNew(false);
    }
  };

  return (
    <section id="section-certifications" className="space-y-4">
      <SectionHeader
        title="Certifications & Credentials"
        count={profile.certifications.length}
        action={
          !isAddingNew && (
            <button
              type="button"
              onClick={handleStartAdd}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add credential</span>
            </button>
          )
        }
      />

      {/* Inline Form */}
      {(isAddingNew || editingId) && (
        <Surface className="p-5 border-zinc-300">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
              <span className="text-xs font-bold text-zinc-900">
                {editingId ? 'Edit Certification' : 'Add Professional Certification'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsAddingNew(false);
                  setEditingId(null);
                }}
                className="text-zinc-400 hover:text-zinc-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Certification Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AWS Certified Solutions Architect"
                  value={draft.certificationName}
                  onChange={(e) => setDraft({ ...draft, certificationName: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Issuing Organization *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Amazon Web Services, Oracle"
                  value={draft.issuingOrganization}
                  onChange={(e) => setDraft({ ...draft, issuingOrganization: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Issue Date</label>
                <input
                  type="text"
                  placeholder="e.g. Aug 2024"
                  value={draft.issueDate}
                  onChange={(e) => setDraft({ ...draft, issueDate: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Credential URL / Verification ID</label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={draft.credentialUrl}
                  onChange={(e) => setDraft({ ...draft, credentialUrl: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-700 mb-1">Validated Competencies (comma-separated)</label>
              <input
                type="text"
                placeholder="e.g. Cloud Security, High Availability, VPC Networking"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-zinc-900 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100">
              <button
                type="button"
                onClick={() => {
                  setIsAddingNew(false);
                  setEditingId(null);
                }}
                className="px-3 py-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 rounded-lg cursor-pointer"
              >
                {editingId ? 'Save changes' : 'Add certification'}
              </button>
            </div>
          </form>
        </Surface>
      )}

      {/* Editorial Rows */}
      {profile.certifications.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No certifications documented"
          description="Industry credentials provide external validation and anchor domain expertise in your capability profile."
          action={
            <button
              type="button"
              onClick={handleStartAdd}
              className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Add first credential
            </button>
          }
        />
      ) : (
        <Surface className="divide-y divide-zinc-100">
          {profile.certifications.map((cert) => (
            <article
              key={cert.id}
              className="p-4 sm:p-5 hover:bg-zinc-50/40 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0 max-w-3xl">
                <div>
                  <h3 className="text-sm font-bold tracking-tight text-zinc-900">
                    {cert.certificationName}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium pt-0.5">
                    <span className="text-zinc-900 font-semibold">{cert.issuingOrganization}</span>
                    {cert.issueDate && (
                      <>
                        <span>&bull;</span>
                        <span className="font-mono text-[11px] text-zinc-400">{cert.issueDate}</span>
                      </>
                    )}
                  </div>
                </div>

                {cert.relatedSkills.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {cert.relatedSkills.map((skill) => (
                      <span
                        key={skill}
                        className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 border border-zinc-200/60"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                {cert.credentialUrl && (
                  <div className="pt-1">
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-indigo-700 hover:underline"
                    >
                      <span>Verify credential</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0 self-start">
                <button
                  type="button"
                  onClick={() => handleStartEdit(cert)}
                  className="px-2.5 py-1 text-xs text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => deleteCertification(cert.id)}
                  className="px-2.5 py-1 text-xs text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
        </Surface>
      )}
    </section>
  );
}
