class myArray {
    constructor() {
        this.arr = [];
    }
    push(val) {
        this.arr.push(val);
    }
    get(index) {
        return this.arr[index];
    }
    pop() {
        return this.arr.pop();
    }
    forEach(fn) {
        for (let i = 0; i < this.arr.length; i++) {
            fn(this.arr[i]);
        }
    }

    filter(fnToRunOnEachElement) {
        let conditionalArr = [];
        for (let element of this.arr) {
            if(fnToRunOnEachElement(element)) {
                conditionalArr.push(element);
            }
        }
        return conditionalArr;
    }

    map(fnToRunOnEachElement) {
        let mappedArr = [];
        for (let element of this.arr) {
            mappedArr.push(fnToRunOnEachElement(element));
        }
        return mappedArr;
    }
}



document.addEventListener("DOMContentLoaded", () => {

    let array = new myArray();

    array.push(-5);
    array.push(4);
    array.push(17);
    array.push(2);

    let i = 0;
    while (i < array.length) {
        let current = array.get(i);
        console.log(current);
        i++;
    };

    array.forEach((current) => {
        console.log(current);
    });

    let greaterThanOne = array.filter((currentElement) => {
        if (currentElement > 1) {
            return true;
        }
        return false;
    });
    console.log(greaterThanOne);

    let mappedArr = array.map((currentElement) => {
        return currentElement * 10;
    });

    console.log(mappedArr);

    /* let mappedArr2 = array.map( e => e * 10);
    console.log(mappedArr2); */
});