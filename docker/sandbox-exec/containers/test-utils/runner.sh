#!/bin/bash
# Common test runner script for all languages

set -e

# Resource limits
MAX_MEMORY=128M
MAX_TIME=30s
MAX_OUTPUT=1M

# Function to run code with limits
run_with_limits() {
    local lang=$1
    local code_file=$2
    local test_file=$3
    
    case $lang in
        "typescript"|"ts")
            timeout $MAX_TIME node -e "
                const fs = require('fs');
                const code = fs.readFileSync('$code_file', 'utf8');
                eval(code);
            " < /dev/null
            ;;
        "python"|"py")
            timeout $MAX_TIME python3 "$code_file" < /dev/null
            ;;
        "java")
            # Compile first
            timeout $MAX_TIME javac "$code_file" 2>&1 | head -c $MAX_OUTPUT
            if [ $? -eq 0 ]; then
                # Run compiled class
                local class_name=$(basename "$code_file" .java)
                timeout $MAX_TIME java "$class_name" < /dev/null
            fi
            ;;
        *)
            echo "Unsupported language: $lang"
            exit 1
            ;;
    esac
}

# Main execution
if [ $# -lt 2 ]; then
    echo "Usage: $0 <language> <code_file> [test_file]"
    exit 1
fi

run_with_limits "$@"
