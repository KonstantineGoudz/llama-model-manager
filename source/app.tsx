// --- CLEAN REWRITE STARTS HERE ---
import React from 'react';
import { useState, useEffect } from 'react';
import { useInput, Text, Box } from 'ink';
import fs from 'fs';
import path from 'path';
import { DEFAULT_CONFIG } from './config.js';
import { spawn } from 'child_process';

const CONFIG_DIR = path.join(process.cwd(), 'config');
const MODELS_DIR = path.join(process.env['HOME'] || '', 'models');

type Mode = 'select' | 'prompt' | 'edit' | 'editValue' | 'run';

export default function App() {
    const [mode, setMode] = useState<Mode>('select');
    const [models, setModels] = useState<string[]>([]);
    const [selected, setSelected] = useState(0);
    const [chosen, setChosen] = useState<string | null>(null);
    const [configPromptSelected, setConfigPromptSelected] = useState(0); // 0: Edit, 1: Run
    const [editConfig, setEditConfig] = useState<any>(null);
    const [editIndex, setEditIndex] = useState(0);
    const [editValue, setEditValue] = useState('');
    const [runCmd, setRunCmd] = useState<string | null>(null);
    const [runOutput, setRunOutput] = useState('');

    // Load models on mount
    useEffect(() => {
        try {
            const files = fs.readdirSync(MODELS_DIR).filter(f => f.endsWith('.gguf'));
            setModels(files);
        } catch (e) {
            setModels([]);
        }
    }, []);

    // When a model is chosen, ensure config exists
    useEffect(() => {
        if (!chosen) return;
        const configFile = path.join(CONFIG_DIR, chosen.replace(/\.gguf$/, '.json'));
        if (!fs.existsSync(CONFIG_DIR)) {
            fs.mkdirSync(CONFIG_DIR, { recursive: true });
        }
        if (!fs.existsSync(configFile)) {
            fs.writeFileSync(configFile, JSON.stringify(DEFAULT_CONFIG, null, 2));
        }
        setMode('prompt');
    }, [chosen]);

    // Actually run llama-server
    useEffect(() => {
        if (mode === 'run' && chosen) {
            const configFile = path.join(CONFIG_DIR, chosen.replace(/\.gguf$/, '.json'));
            const config = JSON.parse(fs.readFileSync(configFile, 'utf-8'));
            const modelPath = path.join(MODELS_DIR, chosen);
            let cmdArr = [
                'llama-server',
                '-m', modelPath,
                '--host', config.host,
                '--port', String(config.port),
                '-ngl', String(config.numGpuLayers),
                '-c', String(config.contextLen)
            ];
            if (config.verbose) cmdArr.push('-v');
            if (config.jinja) cmdArr.push('--jinja');
            setRunCmd(cmdArr.join(' '));
        }
    }, [mode, chosen]);

    useEffect(() => {
        if (runCmd) {
            setRunOutput('');
            const proc = spawn(runCmd, { shell: true });
            proc.stdout.on('data', (data: Buffer) => {
                setRunOutput(prev => prev + data.toString());
            });
            proc.stderr.on('data', (data: Buffer) => {
                setRunOutput(prev => prev + data.toString());
            });
            proc.on('close', (code: number) => {
                setRunOutput(prev => prev + `\nProcess exited with code ${code}\n`);
                return; // Ensure all code paths return a value
            });
        }
    }, [runCmd]);

    useInput((input, key) => {
        if (mode === 'select') {
            if (key.upArrow) setSelected(s => (s - 1 + models.length) % models.length);
            else if (key.downArrow) setSelected(s => (s + 1) % models.length);
            else if (key.return) {
                const model = models[selected];
                if (model) setChosen(model);
            }
            return;
        }
        if (mode === 'prompt') {
            if (key.upArrow || key.downArrow) setConfigPromptSelected(s => 1 - s);
            else if (key.return) {
                if (configPromptSelected === 0) {
                    // Edit
                    const configFile = path.join(CONFIG_DIR, chosen!.replace(/\.gguf$/, '.json'));
                    const content = fs.readFileSync(configFile, 'utf-8');
                    setEditConfig(JSON.parse(content));
                    setEditIndex(0);
                    setEditValue('');
                    setMode('edit');
                } else {
                    setMode('run');
                }
            }
            return;
        }
        if (mode === 'edit' && editConfig) {
            const keys = Object.keys(editConfig);
            if (key.upArrow) setEditIndex(i => (i - 1 + keys.length) % keys.length);
            else if (key.downArrow) setEditIndex(i => (i + 1) % keys.length);
            else if (key.return) {
                const k = String(keys[editIndex]);
                setEditValue(String(editConfig[k]));
                setMode('editValue');
            } else if (key.escape) {
                setMode('prompt');
            }
            return;
        }
        if (mode === 'editValue' && editConfig) {
            const keys = Object.keys(editConfig);
            const k = String(keys[editIndex]);
            if (key.return) {
                setEditConfig({ ...editConfig, [k]: editValue });
                // Save to file
                const configFile = path.join(CONFIG_DIR, chosen!.replace(/\.gguf$/, '.json'));
                fs.writeFileSync(configFile, JSON.stringify({ ...editConfig, [k]: editValue }, null, 2));
                setMode('edit');
            } else if (key.escape) {
                setMode('edit');
            } else if (key.backspace || key.delete) {
                setEditValue(editValue.slice(0, -1));
            } else if (input && input.length === 1) {
                setEditValue(editValue + input);
            }
            return;
        }
    })
        // Basic UI output for each mode
        return (
            <Box flexDirection="column">
                <Text color="green">llama-ink</Text>
                <Text>Mode: {mode}</Text>
                {mode === 'select' && (
                    <>
                        <Text>Select a model:</Text>
                        {models.length === 0 && <Text color="red">No models found in ~/models</Text>}
                        {models.map((m, i) => (
                            <Text
                                key={m}
                                color={i === selected ? 'yellow' : 'white'}
                                backgroundColor={i === selected ? 'blue' : undefined}
                                bold={i === selected}
                            >
                                {i === selected ? '> ' : '  '}{m}
                            </Text>
                        ))}
                    </>
                )}
                {mode === 'prompt' && (
                    <>
                        <Text>Model: {chosen}</Text>
                        <Text color={configPromptSelected === 0 ? 'yellow' : undefined} backgroundColor={configPromptSelected === 0 ? 'blue' : undefined} bold={configPromptSelected === 0}>
                            {configPromptSelected === 0 ? '> Edit config' : '  Edit config'}
                        </Text>
                        <Text color={configPromptSelected === 1 ? 'yellow' : undefined} backgroundColor={configPromptSelected === 1 ? 'blue' : undefined} bold={configPromptSelected === 1}>
                            {configPromptSelected === 1 ? '> Run model' : '  Run model'}
                        </Text>
                    </>
                )}
                {mode === 'edit' && editConfig && (
                    <>
                        <Text>Edit config for {chosen}:</Text>
                        {Object.keys(editConfig).map((k, i) => (
                            <Text
                                key={k}
                                color={i === editIndex ? 'yellow' : 'white'}
                                backgroundColor={i === editIndex ? 'blue' : undefined}
                                bold={i === editIndex}
                            >
                                {i === editIndex ? '> ' : '  '}{k}: {String(editConfig[k])}
                            </Text>
                        ))}
                        <Text dimColor>Press Enter to edit value, Esc to go back</Text>
                    </>
                )}
                {mode === 'editValue' && editConfig && (
                    <>
                        <Text>Edit value for {Object.keys(editConfig)[editIndex]}:</Text>
                        <Text color="magenta">{editValue}</Text>
                        <Text dimColor>Type new value, Enter to save, Esc to cancel</Text>
                    </>
                )}
                {mode === 'run' && (
                    <>
                        <Text>Running model: {chosen}</Text>
                        <Text dimColor>Output:</Text>
                        {runOutput.length === 0 ? (
                            <Text dimColor>No output yet...</Text>
                        ) : (
                            runOutput.split(/\r?\n/).map((line, i) => (
                                <Text key={i}>{line}</Text>
                            ))
                        )}
                    </>
                )}
            </Box>
        );
    }