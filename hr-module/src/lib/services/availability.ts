import type { Employee, Availability, AvailabilityStatus } from '@/types/hr';

/**
 * Calculate availability status from allocation numbers.
 * Rule-based MVP — designed to be replaceable with an AI/API implementation.
 */
export function calculateAvailabilityStatus(
  currentAllocation: number,
  upcomingAllocation: number
): AvailabilityStatus {
  if (currentAllocation >= 95) return 'fully_allocated';
  if (currentAllocation >= 60) return 'partially_available';
  if (currentAllocation === 0 && upcomingAllocation >= 80) return 'available_soon';
  if (currentAllocation <= 20) return 'available';
  return 'partially_available';
}

export function calculateAvailableCapacity(
  currentAllocation: number,
  upcomingAllocation: number
): number {
  const consumed = Math.max(currentAllocation, upcomingAllocation);
  return Math.max(0, 100 - consumed);
}

export function getAvailabilityLabel(status: AvailabilityStatus): string {
  switch (status) {
    case 'available': return 'Available';
    case 'partially_available': return 'Partially Available';
    case 'fully_allocated': return 'Fully Allocated';
    case 'available_soon': return 'Available Soon';
  }
}

export function getAvailabilityColor(status: AvailabilityStatus): string {
  switch (status) {
    case 'available': return 'text-green-700 bg-green-50 border-green-200';
    case 'partially_available': return 'text-amber-700 bg-amber-50 border-amber-200';
    case 'fully_allocated': return 'text-red-700 bg-red-50 border-red-200';
    case 'available_soon': return 'text-blue-700 bg-blue-50 border-blue-200';
  }
}

export function getAvailabilityDotColor(status: AvailabilityStatus): string {
  switch (status) {
    case 'available': return 'bg-green-500';
    case 'partially_available': return 'bg-amber-500';
    case 'fully_allocated': return 'bg-red-500';
    case 'available_soon': return 'bg-blue-500';
  }
}

export function filterByAvailability(
  employees: Employee[],
  statuses: AvailabilityStatus[]
): Employee[] {
  if (!statuses || statuses.length === 0) return employees;
  return employees.filter((e) => statuses.includes(e.availability.status));
}

export function isAvailableWithin(employee: Employee, days: number): boolean {
  const status = employee.availability.status;
  if (status === 'available') return true;
  if (status === 'partially_available') return true;
  if (status === 'available_soon') {
    const endDates = employee.currentProjects.map((p) => new Date(p.expectedEndDate));
    const soonest = endDates.sort((a, b) => a.getTime() - b.getTime())[0];
    if (!soonest) return days >= 60;
    const today = new Date();
    const diffDays = Math.ceil((soonest.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays <= days;
  }
  const endDates = employee.currentProjects.map((p) => new Date(p.expectedEndDate));
  const soonest = endDates.sort((a, b) => a.getTime() - b.getTime())[0];
  if (!soonest) return false;
  const today = new Date();
  const diffDays = Math.ceil((soonest.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays <= days;
}
