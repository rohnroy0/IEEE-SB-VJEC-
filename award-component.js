(() => {
const root = document.getElementById("achievement");

const SVG_NS = "http://www.w3.org/2000/svg";

const defs = root.querySelector("defs");


/* Create SVG elements */

function createSVG(tag, attributes, parent) {

    const element = document.createElementNS(
        SVG_NS,
        tag
    );

    Object.entries(attributes).forEach(([key,value]) => {

        element.setAttribute(key,value);

    });

    if (parent) {
        parent.appendChild(element);
    }

    return element;
}


/* Generate medal petals */

for (let i = 0; i < 24; i++) {

    createSVG("use", {

        href: "#medalPetal",

        transform: `rotate(${i * 15} 60 60)`

    }, document.getElementById("medalPetals"));

}


/* Smooth ribbon width interpolation */

function interpolate(t, keys) {

    for (let i = 0; i < keys.length - 1; i++) {

        if (t <= keys[i + 1][0]) {

            const a = keys[i];
            const b = keys[i + 1];

            const progress =
                (t - a[0]) / (b[0] - a[0]);

            const f =
                (1 - Math.cos(Math.PI * progress)) / 2;

            return a[1] + (b[1] - a[1]) * f;
        }
    }

    return keys[keys.length - 1][1];
}


/* Generate continuous twisting ribbon */

function buildRibbon(name, widthKeys, faces) {

    const spine = document.getElementById(
        name + "Spine"
    );

    const group = document.getElementById(
        name + "Surface"
    );

    const length = spine.getTotalLength();


    /* Calculate both ribbon edges */

    function section(t) {

        const distance = t * length;

        const p = spine.getPointAtLength(distance);

        const a = spine.getPointAtLength(
            Math.max(0, distance - .8)
        );

        const b = spine.getPointAtLength(
            Math.min(length, distance + .8)
        );

        const dx = b.x - a.x;
        const dy = b.y - a.y;

        const magnitude = Math.hypot(dx,dy) || 1;

        const width = interpolate(t,widthKeys);

        return {

            p,

            A: [
                p.x - dy / magnitude * width,
                p.y + dx / magnitude * width
            ],

            B: [
                p.x + dy / magnitude * width,
                p.y - dx / magnitude * width
            ]

        };
    }


    /* Sample continuous geometry */

    function sample(start,end) {

        const count = Math.max(
            12,
            Math.ceil((end - start) * 300)
        );

        return Array.from(

            {length: count + 1},

            (_,i) => section(

                start + (end - start) * i / count

            )
        );
    }


    function format(point) {

        return point.map(

            value => value.toFixed(3)

        ).join(" ");

    }


    function line(points) {

        return points.map(

            (point,i) =>

                (i ? "L" : "M") + format(point)

        ).join(" ");

    }


    function outline(sections) {

        return (

            line(sections.map(s => s.A))

            + " L"

            + sections
                .map(s => s.B)
                .reverse()
                .map(format)
                .join(" L")

            + " Z"

        );
    }


    /* Solid base surface prevents visible gaps */

    group.replaceChildren();

    const whole = sample(0,1);

    createSVG("path", {

        d: outline(whole),

        fill: "#ad7925"

    }, group);


    /* Individual metallic face shading */

    faces.forEach((face,index) => {

        const [
            start,
            end,
            stops,
            front
        ] = face;

        const id = `${name}-metal-face-${index}`;

        const p = section(start).p;
        const q = section(end).p;


        const gradient = createSVG(

            "linearGradient",

            {
                id,

                gradientUnits: "userSpaceOnUse",

                x1: p.x,
                y1: p.y,

                x2: q.x,
                y2: q.y
            },

            defs
        );


        stops.forEach(([offset,color]) => {

            createSVG("stop", {

                offset,

                "stop-color": color

            }, gradient);

        });


        const sections = sample(

            Math.max(0,start - .002),

            Math.min(1,end + .002)

        );


        /* Render face */

        createSVG("path", {

            d: outline(sections),

            fill: `url(#${id})`

        }, group);


        /* Bright reflective edge */

        createSVG("path", {

            d: line(

                sections.map(

                    s => front ? s.A : s.B

                )

            ),

            fill: "none",

            stroke: front ? "#fff2b0" : "#d9ae54",

            "stroke-width": front ? 1.15 : .8,

            opacity: .95

        }, group);


        /* Dark reverse edge */

        createSVG("path", {

            d: line(

                sections.map(

                    s => front ? s.B : s.A

                )

            ),

            fill: "none",

            stroke: "#714405",

            "stroke-width": .65,

            opacity: .8

        }, group);

    });

}


/* ================================= */
/* LEFT AND BOTTOM RIBBON            */
/* ================================= */

buildRibbon(

    "left",

    [
        [0,17],
        [.12,17],
        [.23,4],
        [.34,13],
        [.48,16],
        [.66,15],
        [.79,19],
        [.91,5],
        [1,17]
    ],

    [

        /* First illuminated face */

        [
            0,.23,

            [
                [0,"#b3832e"],
                [.24,"#ffe993"],
                [.43,"#fff5b4"],
                [.65,"#c39136"],
                [.9,"#90540b"],
                [1,"#6d3c05"]
            ],

            true
        ],


        /* Reverse-facing bottom surface */

        [
            .23,.91,

            [
                [0,"#693600"],
                [.13,"#a26c1b"],
                [.3,"#d1a048"],
                [.43,"#ffe999"],
                [.53,"#fff2a5"],
                [.64,"#d4a23c"],
                [.8,"#9d6010"],
                [1,"#714005"]
            ],

            false
        ],


        /* Final twist */

        [
            .91,1,

            [
                [0,"#9a5c0a"],
                [.3,"#e0b654"],
                [.54,"#fff0a0"],
                [.8,"#c99737"],
                [1,"#85500a"]
            ],

            true
        ]

    ]

);


/* ================================= */
/* RIGHT RIBBON                      */
/* ================================= */

buildRibbon(

    "right",

    [
        [0,17],
        [.24,18],
        [.43,16],
        [.57,4],
        [.72,12],
        [.9,18],
        [1,17]
    ],

    [

        /* Front face */

        [
            0,.57,

            [
                [0,"#815007"],
                [.15,"#b68227"],
                [.32,"#fff0a4"],
                [.43,"#fff4b9"],
                [.58,"#d3a344"],
                [.8,"#9b600e"],
                [1,"#633300"]
            ],

            true
        ],


        /* Reverse face near trophy */

        [
            .57,1,

            [
                [0,"#643500"],
                [.15,"#915711"],
                [.4,"#c89539"],
                [.62,"#e8c46b"],
                [.78,"#f5dd8b"],
                [1,"#9f6816"]
            ],

            false
        ]

    ]

);


/* ================================= */

})();
