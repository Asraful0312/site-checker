import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod/v4';

function createServer(): McpServer {
    const server = new McpServer({name: "site-checker", version: '1.0.0'});

    server.registerTool(
        'check-server',
        {
            description: 'Check if a website is up and how fast it responds',
            inputSchema: z.object({
                url: z.string().describe('The website to check, like urlmotion.com'),
            })
        },
        async ({url}) => {
            const target = url.startsWith('http') ? url : `https://${url}`;
            const start = Date.now();

            try {
                const res = await fetch(target, {signal: AbortSignal.timeout(10_000)});
                const ms = Date.now() - start;
                const state = res.ok ? 'up' : 'having problem';
                return {
                    content: [{type: 'text', text: `${target} is ${state}. Status ${res.status}, answered in ${ms} ms.`}]
                }
            } catch {
                return {
                   content: [{type: "text", text: `${target} is DOWN, Could not connect`}]
                }
            }
        }
    )

      server.registerTool(
    'get_title',
    {
      description: 'Get the page title of a website',
      inputSchema: z.object({
        url: z.string().describe('The website, like urlmotion.com'),
      }),
    },
    async ({ url }) => {
      const target = url.startsWith('http') ? url : `https://${url}`;
      const html = await (await fetch(target)).text();
      const title = html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim() ?? 'No title found';
      return { content: [{ type: 'text', text: title }] };
    }
  );

    return server
}






void serveStdio(createServer);
console.error('site-checker MCP server running');
