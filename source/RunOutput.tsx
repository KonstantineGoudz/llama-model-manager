import React from 'react';
import {Text} from 'ink';

export interface RunOutputProps {
    runCmd: string;
    runOutput: string;
}

export function RunOutput({runCmd, runOutput}: RunOutputProps) {
    return (
        <>
            <Text>Running: <Text color="yellow">{runCmd}</Text></Text>
            <Text>{runOutput}</Text>
        </>
    );
}
