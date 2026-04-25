import "./options.css";

import { useStorage } from "@plasmohq/storage/hook";
import * as Tabs from "@radix-ui/react-tabs";
import { LogPanel } from "@/components/LogPanel";
import { SettingsPanel } from "@/components/SettingsPanel";
import { storage } from "@/lib/util/storage";
import type { LogEntry } from "@/lib/util/storage";

export default function OptionsPage() {
	const [requestLog] = useStorage<LogEntry[]>({key: "requestLog", instance: storage}, []);
	const entryCount = (requestLog ?? []).length;

	return (
		<div className="min-h-screen bg-gray-900 text-gray-200">
			<Tabs.Root defaultValue="settings" className="flex flex-col">
				<Tabs.List className="flex border-b border-gray-700 px-6">
					<Tabs.Trigger
						value="settings"
						className="px-5 py-3 text-sm font-medium text-gray-500 data-[state=active]:text-purple-400 data-[state=active]:border-b-2 data-[state=active]:border-purple-400 -mb-px"
					>
						Settings
					</Tabs.Trigger>
					<Tabs.Trigger
						value="log"
						className="px-5 py-3 text-sm font-medium text-gray-500 data-[state=active]:text-purple-400 data-[state=active]:border-b-2 data-[state=active]:border-purple-400 -mb-px flex items-center gap-1.5"
					>
						Request Log
						{entryCount > 0 && (
							<span className="bg-gray-700 text-gray-400 text-[11px] px-1.5 py-0.5 rounded-full">
								{entryCount}
							</span>
						)}
					</Tabs.Trigger>
				</Tabs.List>

				<Tabs.Content value="settings">
					<SettingsPanel />
				</Tabs.Content>
				<Tabs.Content value="log">
					<LogPanel />
				</Tabs.Content>
			</Tabs.Root>
		</div>
	);
}
