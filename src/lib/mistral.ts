import MistralClient from '@mistralai/mistralai';

const MISTRAL_API_KEY = 'GdUHcF8ubN7zsReeifNgxRQEppRIywLD';
const client = new MistralClient(MISTRAL_API_KEY);

export async function generateVisualization(topic: string, type: 'mindmap' | 'flowchart' | 'piechart') {
  const prompts = {
    mindmap: `Generate a hierarchical mind map for the topic: "${topic}".
Return ONLY a JSON array where each node has:
- id: string (unique)
- label: string (topic/subtopic text)
- parentId: string | null (null ONLY for root node, parent's id for subtopics)
- level: number (0 for root, increases for each subtopic level)

IMPORTANT: Ensure there is exactly one root node (node with parentId: null).

Example:
[
  {"id": "1", "label": "Main Topic", "parentId": null, "level": 0},
  {"id": "2", "label": "Subtopic 1", "parentId": "1", "level": 1},
  {"id": "3", "label": "Sub-subtopic 1.1", "parentId": "2", "level": 2}
]`,
    
    flowchart: `Generate a flowchart for the process/topic: "${topic}".
Return ONLY a JSON array where each node has:
- id: string (unique)
- label: string (step description)
- type: string (one of: 'start', 'end', 'process', 'decision', 'input')
- parentId: string | null (null ONLY for start node)

IMPORTANT: Ensure there is exactly one start node (node with parentId: null).

Example:
[
  {"id": "1", "label": "Start", "type": "start", "parentId": null},
  {"id": "2", "label": "Process Step", "type": "process", "parentId": "1"},
  {"id": "3", "label": "End", "type": "end", "parentId": "2"}
]`,
    
    piechart: `Generate pie chart data for the topic: "${topic}".
Return ONLY a JSON array where each segment has:
- id: string (unique)
- label: string (segment name)
- value: number (segment size/percentage)
- color: string (hex color code)

Example:
[
  {"id": "1", "label": "Segment 1", "value": 30, "color": "#FF5733"},
  {"id": "2", "label": "Segment 2", "value": 70, "color": "#33FF57"}
]`
  };

  try {
    const response = await client.chat({
      model: 'mistral-tiny',
      messages: [
        { 
          role: 'system', 
          content: 'You are a visualization data generator. Only respond with valid JSON arrays.' 
        },
        { 
          role: 'user', 
          content: prompts[type]
        }
      ],
    });

    const content = response.choices[0].message.content;
    
    // Try to extract JSON if it's wrapped in backticks or code blocks
    const jsonMatch = content.match(/```json?\s*(\[[\s\S]*?\])\s*```/) || content.match(/`(\[[\s\S]*?\])`/);
    const jsonContent = jsonMatch ? jsonMatch[1] : content;
    
    try {
      const data = JSON.parse(jsonContent.trim());
      if (!Array.isArray(data)) {
        throw new Error('Response is not an array');
      }
      return data;
    } catch (parseError) {
      console.error('JSON Parse Error:', parseError);
      console.error('Attempted to parse:', jsonContent);
      return null;
    }
  } catch (error) {
    console.error('Mistral API Error:', error);
    return null;
  }
}