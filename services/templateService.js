
import AsyncStorage from '@react-native-async-storage/async-storage';

const TEMPLATES_KEY = 'social_media_templates';

const defaultTemplates = [
  {
    id: '1',
    title: 'Product Launch',
    template: "🚀 Exciting news! We're launching {product}!\n\n✨ {features}\n\n{cta}\n\n#{hashtags}",
    category: 'business',
    variables: ['product', 'features', 'cta', 'hashtags'],
  },
  {
    id: '2',
    title: 'Motivation Monday',
    template: "💪 Monday Motivation:\n\n{quote}\n\nRemember: {message}\n\n#MondayMotivation #{hashtags}",
    category: 'motivation',
    variables: ['quote', 'message', 'hashtags'],
  },
  {
    id: '3',
    title: 'Tips & Tricks',
    template: "💡 Pro Tip: {tip}\n\nWhy it works: {explanation}\n\nTry it and let us know! 👇\n\n#{hashtags}",
    category: 'educational',
    variables: ['tip', 'explanation', 'hashtags'],
  },
  {
    id: '4',
    title: 'Behind the Scenes',
    template: "🎬 Behind the scenes of {activity}!\n\n{description}\n\nWhat would you like to see more of? 🤔\n\n#{hashtags}",
    category: 'lifestyle',
    variables: ['activity', 'description', 'hashtags'],
  },
];

export const getTemplates = async () => {
  try {
    const templatesJson = await AsyncStorage.getItem(TEMPLATES_KEY);
    return templatesJson ? JSON.parse(templatesJson) : defaultTemplates;
  } catch (error) {
    console.error('Error loading templates:', error);
    return defaultTemplates;
  }
};

export const saveTemplate = async (title, template, category, variables) => {
  try {
    const templates = await getTemplates();
    const newTemplate = {
      id: Date.now().toString(),
      title,
      template,
      category,
      variables,
      custom: true,
      createdAt: new Date().toISOString(),
    };
    
    const updatedTemplates = [newTemplate, ...templates];
    await AsyncStorage.setItem(TEMPLATES_KEY, JSON.stringify(updatedTemplates));
    return newTemplate;
  } catch (error) {
    console.error('Error saving template:', error);
    throw error;
  }
};

export const deleteTemplate = async (templateId) => {
  try {
    const templates = await getTemplates();
    const updatedTemplates = templates.filter(template => template.id !== templateId);
    await AsyncStorage.setItem(TEMPLATES_KEY, JSON.stringify(updatedTemplates));
    return updatedTemplates;
  } catch (error) {
    console.error('Error deleting template:', error);
    throw error;
  }
};

export const fillTemplate = (template, variables) => {
  let filledTemplate = template;
  Object.keys(variables).forEach(key => {
    const placeholder = `{${key}}`;
    filledTemplate = filledTemplate.replace(new RegExp(placeholder, 'g'), variables[key] || '');
  });
  return filledTemplate;
};
