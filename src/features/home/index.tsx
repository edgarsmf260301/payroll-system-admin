import React from 'react';

const Home: React.FC = () => {
  return (
    <div className="p-3 sm:p-4 md:p-6 max-w-4xl mx-auto min-h-screen">
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-6 text-white">Inicio</h1>
      <div className="bg-slate-900/50 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-slate-700 mb-6">
        <p className="text-gray-200 leading-relaxed">
          ¡Bienvenido al Sistema Contable! Esta plataforma ha sido diseñada para
          facilitar la gestión integral de empresas, empleados y procesos
          administrativos relacionados con la nómina, deducciones, vacaciones y
          liquidaciones. Aquí encontrarás todas las herramientas necesarias para
          llevar un control eficiente y seguro de la información contable de tu
          organización.
        </p>
      </div>
      <div className="bg-slate-900/50 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-slate-700 mb-6">
        <p className="text-gray-200 leading-relaxed">
          En la barra lateral izquierda podrás navegar entre las diferentes
          secciones del sistema. Cada módulo está pensado para cubrir una necesidad
          específica: desde la administración de empresas y empleados, hasta la
          gestión de deducciones, nómina, vacaciones y liquidaciones. Todo el
          contenido y las opciones están en español para que la experiencia sea
          clara y accesible.
        </p>
      </div>
      <div className="grid gap-4 sm:gap-6">
        <div className="bg-slate-900/50 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-slate-700">
          <h3 className="text-lg sm:text-xl font-semibold text-blue-400 mb-3">Empresas</h3>
          <p className="text-gray-200 leading-relaxed">
            La sección de <b>Empresas</b> te permitirá registrar, editar y consultar
            la información de las distintas compañías que forman parte de tu grupo
            empresarial. Podrás mantener actualizados los datos y acceder rápidamente
            a la información relevante de cada empresa.
          </p>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-slate-700">
          <h3 className="text-lg sm:text-xl font-semibold text-green-400 mb-3">Empleados</h3>
          <p className="text-gray-200 leading-relaxed">
            En <b>Empleados</b> podrás gestionar el personal de cada empresa,
            registrar nuevos empleados, actualizar sus datos y consultar su historial
            laboral. Además, tendrás acceso a herramientas para administrar la nómina,
            vacaciones y liquidaciones de manera sencilla y eficiente.
          </p>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-slate-700">
          <h3 className="text-lg sm:text-xl font-semibold text-purple-400 mb-3">Gestionar</h3>
          <p className="text-gray-200 leading-relaxed">
            El módulo de <b>Gestionar</b> te ofrece acceso directo a las funciones de
            nómina, vacaciones y liquidaciones. Desde aquí podrás calcular y revisar
            los pagos, gestionar los periodos vacacionales y realizar los procesos de
            liquidación de empleados, todo de forma centralizada y automatizada.
          </p>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-sm rounded-xl p-4 sm:p-6 border border-slate-700">
          <h3 className="text-lg sm:text-xl font-semibold text-yellow-400 mb-3">Configuración</h3>
          <p className="text-gray-200 leading-relaxed">
            Finalmente, en la sección de <b>Configuración</b> podrás personalizar las
            opciones del sistema según las necesidades de tu empresa, ajustar
            parámetros y definir reglas para el cálculo de deducciones y otros
            procesos. Si tienes dudas, consulta esta guía o navega por las
            diferentes secciones para descubrir todo lo que el sistema puede hacer
            por ti.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;
