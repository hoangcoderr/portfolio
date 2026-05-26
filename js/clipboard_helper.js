
function copyToClipboard(text) {
    if (!navigator.clipboard) {
        // Fallback for unsecured contexts or older browsers
        var textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.top = "0";
        textArea.style.left = "0";
        textArea.style.position = "fixed";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
            var successful = document.execCommand('copy');
            var msg = successful ? 'successful' : 'unsuccessful';
            alert('Link copied to clipboard!');
        } catch (err) {
            console.error('Fallback: Oops, unable to copy', err);
            prompt("Copy this link:", text);
        }
        document.body.removeChild(textArea);
        return;
    }
    navigator.clipboard.writeText(text).then(function () {
        alert('Link copied to clipboard!');
    }, function (err) {
        console.error('Async: Could not copy text: ', err);
        prompt("Copy this link:", text);
    });
}
