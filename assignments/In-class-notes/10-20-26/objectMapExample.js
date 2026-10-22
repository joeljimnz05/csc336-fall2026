document.addEventListener("DOMContentLoaded", () => { 

    let data = [
        {
            name: "Joel"
        }
    ];

    let mappedArr = data.map( (obj) => obj.name.toLowerCase() );
    console.log(data);
    console.log(mappedArr);
});
