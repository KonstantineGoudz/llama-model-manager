import React from 'react';
import {Text} from 'ink';

export interface ConfigEditorProps {
    chosen: string;
    editConfig: any;
    editIndex: number;
    editValue: string;
    editing: boolean;
    savePrompt: boolean;
}
export function ConfigEditor({chosen, editConfig, editIndex, editValue, editing, savePrompt}: ConfigEditorProps) {
    const keys = editConfig ? Object.keys(editConfig) : [];
    const currentKey = keys[editIndex] || '';
    if (!editConfig || keys.length === 0) {
        return (
            <Text color="red">Config is empty or invalid: {JSON.stringify(editConfig)}</Text>
        );
    }
    return (
        <>
            <Text>
                Editing config for <Text color="green">{chosen}</Text>:
            </Text>
            {keys.map((k, i) => (
                <Text key={k} color={i === editIndex ? 'yellow' : undefined}>
                    {k}: {" "}{i === editIndex && editing ? editValue : String(editConfig[k])}{i === editIndex ? (editing ? ' ←' : ' <') : ''}
                </Text>
            ))}
            <Text color={editIndex === keys.length ? 'yellow' : undefined}>
                {editIndex === keys.length ? 'Save and exit <' : 'Save and exit'}
            </Text>
            {editing ? (
                <Text>
                    Type new value for <Text color="yellow">{currentKey}</Text> and press Enter (Esc to cancel).
                </Text>
            ) : savePrompt ? (
                <Text>
                    Save changes? (y/n)
                </Text>
            ) : (
                <Text>
                    Use ↑/↓ to select, Enter to edit or save.
                </Text>
            )}
        </>
    );
// ...existing code...
}
