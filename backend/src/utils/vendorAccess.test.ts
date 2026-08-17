import { describe, it, expect } from 'vitest';
import { getVisibleNetworkLevels, ALL_NETWORK_LEVELS } from './vendorAccess';

describe('vendorAccess', () => {
  it("getVisibleNetworkLevels('ADMIN') should return every level even after a hypothetical new value is appended to ALL_NETWORK_LEVELS", () => {
    const originalLength = ALL_NETWORK_LEVELS.length;
    
    // 1. Verify ADMIN gets all current levels
    expect(getVisibleNetworkLevels('ADMIN')).toEqual(ALL_NETWORK_LEVELS);
    
    // 2. Append a hypothetical new tier
    ALL_NETWORK_LEVELS.push('HYPOTHETICAL_TIER' as any);
    
    // 3. Verify ADMIN automatically gets the new tier without modifying NETWORK_VISIBILITY map
    const adminLevels = getVisibleNetworkLevels('ADMIN');
    expect(adminLevels).toContain('HYPOTHETICAL_TIER');
    expect(adminLevels).toEqual(ALL_NETWORK_LEVELS);
    
    // 4. Verify other roles do NOT get the hypothetical tier (since NETWORK_VISIBILITY was not touched)
    const managerLevels = getVisibleNetworkLevels('MANAGER');
    expect(managerLevels).not.toContain('HYPOTHETICAL_TIER');

    // Restore original array
    ALL_NETWORK_LEVELS.length = originalLength;
  });
});
