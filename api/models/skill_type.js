'use strict';
 
const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class skill_type extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  skill_type.init({
    name: DataTypes.STRING,
    short_name: DataTypes.STRING,
    school_id:DataTypes.INTEGER,
    owner_id:DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'skill_type',
    tableName: "skill_types"

  });

return skill_type;
}