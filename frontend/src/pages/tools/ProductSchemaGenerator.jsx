import ToolSeoPage from '../../components/ToolSeoPage';
import { TOOL_PAGES } from './toolPages';

export default function ProductSchemaGenerator() {
  return <ToolSeoPage {...TOOL_PAGES.schema} />;
}
