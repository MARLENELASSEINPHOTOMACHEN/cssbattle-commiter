function run(code) {
  processedCode = code
    // remove last semicolons
    .replace(/;(\s*})/g, "$1")

    // remove closing tag
    .replace(/<\/\w+>(\s*<style>)/g, "$1")
    .replace(/<\/style>/gi, "")

    // remove spaces around special characters
    .replace(/\s*\#/g, "#")
    .replace(/\%\s*/g, "%")

    // remove spaces:
    //before comments
    .replace(/(\s*}+\s*)+<\!\-\-/g, "<!--")
    //before closing tag
    .replace(/(\s*}+\s*)+<\/style>/g, "</style>")
    //end of string
    .replace(/(\s*}+\s*)+$/, "")

    // remove whitespace
    .replace(/\<\!--\s*?[^\s?\[][\s\S]*?--\>/g, "")
    .replace(/\>\s*\</g, "><")
    .replace(/\/\*.*?\*\/|\/\*[\s\S]*?\*\//g, "")
    .replace(/\n|\t|\v|\s{2,}/g, " ")
    .replace(/\s*\{\s*/g, "{")
    .replace(/\s*\}\s*/g, "}")
    .replace(/\s*\:\s*/g, ":")
    .replace(/\s*\;\s*/g, ";")
    .replace(/\s*\,\s*/g, ",")
    .replace(/\s*\~\s*/g, "~")
    .replace(/\s*\>\s*/g, ">")
    .replace(/\s*\+\s*/g, "+")
    .replace(/\s*\!\s*/g, "!");

  return processedCode;
}
