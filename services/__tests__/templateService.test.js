
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getTemplates,
  saveTemplate,
  deleteTemplate,
  fillTemplate,
} from '../templateService';

describe('Template Service', () => {
  beforeEach(() => {
    AsyncStorage.clear();
    jest.clearAllMocks();
  });

  describe('getTemplates', () => {
    it('should return default templates when storage is empty', async () => {
      const templates = await getTemplates();
      expect(templates).toBeDefined();
      expect(templates.length).toBeGreaterThan(0);
      expect(templates[0]).toHaveProperty('id');
      expect(templates[0]).toHaveProperty('title');
      expect(templates[0]).toHaveProperty('template');
    });

    it('should return stored templates when available', async () => {
      const mockTemplates = [
        {
          id: 'test1',
          title: 'Test Template',
          template: 'Test {variable}',
          category: 'test',
        },
      ];
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockTemplates));

      const templates = await getTemplates();
      expect(templates).toEqual(mockTemplates);
    });
  });

  describe('saveTemplate', () => {
    it('should save a new template successfully', async () => {
      const title = 'New Template';
      const template = 'Hello {name}!';
      const category = 'greeting';
      const variables = ['name'];

      const result = await saveTemplate(title, template, category, variables);

      expect(result).toMatchObject({
        title,
        template,
        category,
        variables,
        custom: true,
      });
      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeDefined();
    });
  });

  describe('deleteTemplate', () => {
    it('should delete a template by ID', async () => {
      const mockTemplates = [
        { id: '1', title: 'Template 1' },
        { id: '2', title: 'Template 2' },
      ];
      AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockTemplates));

      const result = await deleteTemplate('1');

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('2');
    });
  });

  describe('fillTemplate', () => {
    it('should fill template variables correctly', async () => {
      const template = 'Hello {name}! Welcome to {platform}.';
      const variables = { name: 'John', platform: 'Twitter' };

      const result = fillTemplate(template, variables);

      expect(result).toBe('Hello John! Welcome to Twitter.');
    });

    it('should handle missing variables', async () => {
      const template = 'Hello {name}! Welcome to {platform}.';
      const variables = { name: 'John' };

      const result = fillTemplate(template, variables);

      expect(result).toBe('Hello John! Welcome to .');
    });
  });
});
