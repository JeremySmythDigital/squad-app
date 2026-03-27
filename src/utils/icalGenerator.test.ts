import { test, describe } from 'node:test';
import assert from 'node:assert';
import { generateICalContent } from './icalGenerator.ts';

describe('icalGenerator', () => {
  describe('generateICalContent', () => {
    test('should generate correct iCal content for multiple events', () => {
      const mockEvents = [
        {
          id: 'event-1',
          title: 'Team Practice',
          description: 'Weekly practice session',
          location: 'Field 1',
          start_time: '2024-05-15T18:00:00Z',
          end_time: '2024-05-15T20:00:00Z',
          type: 'practice',
        },
        {
          id: 'event-2',
          title: 'Championship Game',
          description: 'Final match of the season',
          location: 'Main Stadium',
          start_time: '2024-05-20T14:00:00Z',
          end_time: '2024-05-20T16:00:00Z',
          type: 'game',
        },
        {
          id: 'event-3',
          title: 'Team Dinner',
          description: null, // Test without description
          location: null, // Test without location
          start_time: '2024-05-21T19:00:00Z',
          // Test without end time
          type: 'other',
        }
      ];

      const teamName = 'The Squad';
      const content = generateICalContent(mockEvents, teamName);

      // Verify header information
      assert.ok(content.includes('BEGIN:VCALENDAR'));
      assert.ok(content.includes('VERSION:2.0'));
      assert.ok(content.includes('X-WR-CALNAME:The Squad - Squad'));

      // Verify that all VEVENT blocks exist
      const veventMatches = content.match(/BEGIN:VEVENT/g);
      assert.strictEqual(veventMatches?.length, 3, 'Should generate 3 VEVENT blocks');

      // Verify event 1 specific content
      assert.ok(content.includes('UID:event-1@squad.app'));
      assert.ok(content.includes('SUMMARY:Team Practice'));
      assert.ok(content.includes('DESCRIPTION:Weekly practice session'));
      assert.ok(content.includes('LOCATION:Field 1'));
      assert.ok(content.includes('CATEGORIES:PRACTICE'));
      assert.ok(content.includes('DTSTART:20240515T180000Z'));
      assert.ok(content.includes('DTEND:20240515T200000Z'));

      // Verify event 2 specific content
      assert.ok(content.includes('UID:event-2@squad.app'));
      assert.ok(content.includes('SUMMARY:Championship Game'));
      assert.ok(content.includes('DESCRIPTION:Final match of the season'));
      assert.ok(content.includes('LOCATION:Main Stadium'));
      assert.ok(content.includes('CATEGORIES:GAME'));
      assert.ok(content.includes('DTSTART:20240520T140000Z'));
      assert.ok(content.includes('DTEND:20240520T160000Z'));

      // Verify event 3 specific content
      assert.ok(content.includes('UID:event-3@squad.app'));
      assert.ok(content.includes('SUMMARY:Team Dinner'));
      assert.ok(content.includes('CATEGORIES:EVENT')); // default category
      assert.ok(content.includes('DTSTART:20240521T190000Z'));
      // Event 3 has no end_time, so it should default to 1 hour after start_time
      assert.ok(content.includes('DTEND:20240521T200000Z'));

      // Verify closing
      assert.ok(content.endsWith('END:VCALENDAR'));
    });
  });
});
