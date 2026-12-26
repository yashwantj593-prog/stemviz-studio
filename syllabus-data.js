const ICSE_SYLLABUS_DATA = {
  version: 'ICSE-aligned Class 9–10 topic map',
  note: 'This is a concise coverage map, not a complete syllabus or official endorsement. Schools may set their own Class 9 exam details. Confirm the active Class 10 examination-year syllabus with CISCE and the school.',
  subjects: {
    math: {
      label: 'Mathematics',
      examHabits: 'Show each algebraic step, define variables, keep exact values until the end when useful, use correct notation, and check that the result answers the question.',
      classes: {
        9: [
          { title: 'Real numbers and surds', outline: 'Rational and irrational numbers, number line representation, surds, rationalisation, and simple proofs of irrationality.' },
          { title: 'Compound interest', outline: 'Amount and compound interest over a small number of years, half-yearly compounding, growth, depreciation, and finding a missing quantity.' },
          { title: 'Algebra', outline: 'Expansions, factorisation, simultaneous linear equations, indices and exponents, and logarithms.' },
          { title: 'Triangles and proof', outline: 'Congruency, inequalities in triangles, midpoint theorem and converse, equal intercept theorem, and Pythagoras theorem.' },
          { title: 'Rectilinear figures and circles', outline: 'Parallelogram properties, polygon constructions, chord and arc properties, and geometric proof.' },
          { title: 'Statistics', outline: 'Collecting and presenting data, raw and grouped data, mean and median, frequency tables, and frequency polygons.' },
          { title: 'Mensuration', outline: 'Area and perimeter of triangles and quadrilaterals, circles, and surface area and volume of cubes and cuboids.' },
          { title: 'Trigonometry', outline: 'Trigonometric ratios, standard angles, complementary angles, and simple right-triangle problems.' },
          { title: 'Coordinate geometry', outline: 'Cartesian coordinates, plotting points, graphical solutions of simultaneous linear equations, and distance between two points.' }
        ],
        10: [
          { title: 'Commercial mathematics', outline: 'GST, discounts, profit and loss, recurring deposits, shares, dividends, and return on investment.' },
          { title: 'Algebra', outline: 'Linear inequations, quadratic equations and roots, ratio and proportion, factor and remainder theorems, matrices, and arithmetic and geometric progressions.' },
          { title: 'Coordinate geometry', outline: 'Reflections, section and midpoint formulae, slope, straight-line equations, and parallel or perpendicular lines.' },
          { title: 'Similarity and loci', outline: 'Similar triangles, proportionality, Basic Proportionality Theorem, loci, maps, and scale models.' },
          { title: 'Circles and constructions', outline: 'Angle and cyclic properties, tangents and secants, circle constructions, and geometric proofs.' },
          { title: 'Mensuration', outline: 'Surface area and volume of cylinders, cones, and spheres, including combinations, melting and recasting, and cost problems.' },
          { title: 'Trigonometry', outline: 'Identities, heights and distances, angles of elevation and depression, and use of trigonometric tables.' },
          { title: 'Statistics', outline: 'Mean, median, mode, histograms, ogives, quartiles, and interquartile range.' },
          { title: 'Probability', outline: 'Random experiments, sample spaces, events, and simple single-event probability.' }
        ]
      }
    },
    physics: {
      label: 'Physics',
      examHabits: 'Name the law or principle, write the formula, substitute values with units, show the calculation, use SI units unless the question says otherwise, and include a labelled diagram when it helps.',
      classes: {
        9: [
          { title: 'Measurements and experimentation', outline: 'Physical quantities, SI units, measuring instruments, least count, and recording experimental observations.' },
          { title: 'Motion in one dimension', outline: 'Distance, displacement, speed, velocity, acceleration, and motion graphs.' },
          { title: 'Laws of motion', outline: 'Force, inertia, Newton’s laws, momentum, and simple applications.' },
          { title: 'Fluids', outline: 'Pressure in fluids, buoyancy, upthrust, density, and floating or sinking.' },
          { title: 'Heat and energy', outline: 'Heat transfer, temperature, energy changes, and basic thermal effects.' },
          { title: 'Light', outline: 'Reflection, images, and introductory optical ideas within the class syllabus.' },
          { title: 'Sound', outline: 'Vibration, wave properties, propagation, and basic sound phenomena.' },
          { title: 'Electricity and magnetism', outline: 'Electric charge and current, simple circuits, resistance and Ohm’s law where prescribed, and introductory magnetism.' }
        ],
        10: [
          { title: 'Force, work, power and energy', outline: 'Turning effect and moments, equilibrium, centre of gravity, circular motion, work, energy, power, machines, and conservation of energy.' },
          { title: 'Light', outline: 'Refraction, refractive index, total internal reflection, lenses, ray diagrams, and the electromagnetic spectrum.' },
          { title: 'Sound', outline: 'Echoes and reflection, vibrations, resonance, loudness, pitch, and quality.' },
          { title: 'Electricity and magnetism', outline: 'Ohm’s law, resistance, series and parallel circuits, electrical power and energy, household wiring and safety, and magnetic effects.' },
          { title: 'Heat', outline: 'Calorimetry, specific heat capacity, latent heat, and heat exchange.' },
          { title: 'Modern physics', outline: 'Atomic nuclei, radioactivity, alpha, beta and gamma radiation, and elementary nuclear energy.' }
        ]
      }
    },
    chemistry: {
      label: 'Chemistry',
      examHabits: 'Write balanced equations, use correct formulae and state symbols when asked, show mole or stoichiometric steps, distinguish observation from inference, and include reaction conditions where required.',
      classes: {
        9: [
          { title: 'Language of chemistry', outline: 'Symbols, valency, radicals, formula writing, balanced equations, relative atomic and molecular masses, and percentage composition.' },
          { title: 'Chemical changes and reactions', outline: 'Combination, decomposition, displacement and double-displacement reactions; exothermic and endothermic changes.' },
          { title: 'Water', outline: 'Solutions, suspensions and colloids, solubility, water of crystallisation, hardness, and water treatment.' },
          { title: 'Atomic structure and bonding', outline: 'Atomic number and mass number, isotopes, electron arrangement, and introductory ionic and covalent bonding.' },
          { title: 'Periodic table', outline: 'Groups, periods, valence electrons, and trends in properties across periods and down groups.' },
          { title: 'Hydrogen', outline: 'Laboratory preparation, properties, tests, uses, and reactions of hydrogen within the syllabus.' },
          { title: 'Gas laws', outline: 'Relationships between gas volume, pressure, and temperature under stated conditions.' },
          { title: 'Atmosphere and environment', outline: 'Composition of air, pollutants, effects, and basic environmental chemistry.' }
        ],
        10: [
          { title: 'Periodic properties', outline: 'Trends in atomic size, metallic character, ionisation energy, electron affinity, and electronegativity as prescribed.' },
          { title: 'Chemical bonding', outline: 'Electrovalent, covalent, and coordinate bonds; electron-dot structures and properties of compounds.' },
          { title: 'Acids, bases and salts', outline: 'Properties, indicators, ions, neutralisation, salts, and reactions of dilute acids.' },
          { title: 'Analytical chemistry', outline: 'Reactions of salts with sodium hydroxide and ammonium hydroxide, observations, and identification of ions.' },
          { title: 'Mole concept and stoichiometry', outline: 'Relative masses, mole calculations, vapour density, formulae, and quantitative reaction calculations.' },
          { title: 'Electrolysis', outline: 'Electrolytes, electrodes, ion migration, oxidation and reduction, and applications of electrolysis.' },
          { title: 'Metallurgy', outline: 'Occurrence and extraction of metals, aluminium, and alloys.' },
          { title: 'Study of compounds', outline: 'Hydrogen chloride, ammonia, nitric acid, and sulphuric acid: preparation, properties, reactions, and uses.' },
          { title: 'Organic chemistry', outline: 'Structure and isomerism, homologous series, nomenclature, hydrocarbons, and prescribed organic reactions.' }
        ]
      }
    }
  }
};

if (typeof window !== 'undefined') window.ICSE_SYLLABUS = ICSE_SYLLABUS_DATA;
if (typeof module !== 'undefined' && module.exports) module.exports = ICSE_SYLLABUS_DATA;
