#!/bin/bash

# Store the path to the folder
dir="$HOME/models/"

# List all files in $dir with a .gguf extension and save it to the models variable
models=($(find "$dir" -name "*.gguf"))

# If no models are found, exit the script
if [ ${#models[@]} -eq 0 ]; then
  echo "No .gguf files found in $dir"
  exit 1
fi

# List all the models and ask the user to make a selection
echo "Available models:"
for i in "${!models[@]}"; do
  echo "$i: ${models[$i]}"
done

# Read the user's selection
read -p "Enter the number corresponding to the model you want to use: " selection

# Check if the selection is valid
if ! [[ "$selection" =~ ^[0-9]+$ ]] || (( selection < 0 || selection >= ${#models[@]} )); then
  echo "Invalid selection"
  exit 1
fi

# Update the model variable to be the full path to the selected file
model="${models[$selection]}"

echo "Selected model: $model"
nohup llama-server -m $model  \
	--host 0.0.0.0 \
	--port 8000 \
	-ngl 90 \
	-v \
	--jinja \
	-c 18000 &

